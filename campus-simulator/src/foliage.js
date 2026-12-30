import * as T from 'three'
import { canvas, heights, onWest, randGen } from './map.js'
import { bare, frost, snow, SNOW } from './winter.js'
// Shared clock for everything that moves in the wind.
export const wind = { value: 0 }
// 1 at night, for the stars, the moon and the pools of lamplight.
export const night = { value: 0 }
// The painted lawns are pale, so the ground and its blades share this deeper tint.
export const GRADE = [0.86, 0.95, 0.78]
// Warm pools below the lamps that architecture.js spaces along University Avenue.
export const lamplight = `
vec3 lamplight(vec2 p){
  float z=mod(p.y+202.,24.)-12.;
  float d=min(length(vec2(p.x+31.99,z)),length(vec2(p.x+41.9,z)));
  return vec3(1.,.6,.24)*night*(.95*exp(-d*d*.075)+.16*exp(-d*.2))*step(-202.,p.y)*step(p.y,182.);
}
`
const rnd = randGen(4021)

// Red holds the shade of each leaf and green its coverage, so mipmaps never bleed a dark fringe.
let texture
function leaves() {
  if (texture) return texture
  texture = new T.CanvasTexture(
    canvas(256, (c) => {
      c.fillStyle = 'rgb(120,0,0)'
      c.fillRect(0, 0, 256, 256)
      for (let i = 0; i < 150; i++) {
        const a = rnd() * 6.28,
          lobe = 0.76 + 0.24 * Math.sin(a * 5 + 1),
          d = 112 * lobe * Math.sqrt(rnd()) * (0.5 + 0.5 * Math.min(1, i / 40)),
          s = 9 + rnd() * 7
        c.save()
        c.translate(128 + d * Math.cos(a), 128 + d * Math.sin(a))
        c.rotate(a + (rnd() - 0.5) * 2.2)
        c.fillStyle = 'rgb(' + Math.floor(70 + 185 * rnd()) + ',255,0)'
        c.beginPath()
        c.moveTo(-s, 0)
        c.quadraticCurveTo(-s * 0.2, -s * 0.95, s * 1.25, 0)
        c.quadraticCurveTo(-s * 0.2, s * 0.95, -s, 0)
        c.fill()
        c.restore()
      }
    }),
  )
  texture.anisotropy = 4
  return texture
}

// Forked twigs for the winter crowns, in the same two channels.
let bareTexture
function twigs() {
  if (bareTexture) return bareTexture
  const r = randGen(88)
  bareTexture = new T.CanvasTexture(
    canvas(256, (c) => {
      c.fillStyle = 'rgb(120,0,0)'
      c.fillRect(0, 0, 256, 256)
      c.lineCap = 'round'
      function grow(x, y, a, len, w) {
        const u = x + Math.cos(a) * len,
          v = y + Math.sin(a) * len
        c.strokeStyle = 'rgb(' + Math.floor(90 + 110 * r()) + ',255,0)'
        c.lineWidth = w
        c.beginPath()
        c.moveTo(x, y)
        c.lineTo(u, v)
        c.stroke()
        if (len < 13) return
        for (const side of [-1, 1])
          grow(u, v, a + side * (0.25 + r() * 0.4), len * (0.66 + r() * 0.16), w * 0.74)
      }
      for (let i = 0; i < 5; i++) grow(128, 128, i * 1.257 + r() * 0.5, 34 + r() * 8, 7)
    }),
  )
  bareTexture.anisotropy = 4
  return bareTexture
}
// One bare tree a metre tall. Every tree borrows it for the winter.
let skeleton, bark
const skeletons = []
export function branches() {
  const pos = [],
    r = randGen(57),
    up = new T.Vector3(0, 1, 0)
  function limb(from, dir, len, w, depth) {
    const to = from.clone().addScaledVector(dir, len),
      side = new T.Vector3()
        .crossVectors(dir, Math.abs(dir.y) > 0.9 ? new T.Vector3(1, 0, 0) : up)
        .normalize(),
      across = new T.Vector3().crossVectors(dir, side)
    const ring = (at, w, i) =>
      at
        .clone()
        .addScaledVector(side, w * Math.cos(i * 2.0944))
        .addScaledVector(across, w * Math.sin(i * 2.0944))
    for (let i = 0; i < 3; i++) {
      const [a, b, c, d] = [
        ring(from, w, i),
        ring(from, w, i + 1),
        ring(to, w * 0.6, i + 1),
        ring(to, w * 0.6, i),
      ]
      for (const p of [a, b, c, a, c, d]) pos.push(p.x, p.y, p.z)
    }
    if (!depth) return
    const n = depth === 2 ? 3 : 2
    for (let i = 0; i < n; i++) {
      const spread = new T.Vector3(r() - 0.5, r() * 0.5, r() - 0.5).normalize()
      limb(
        to,
        dir.clone().addScaledVector(spread, 0.85).normalize(),
        len * (0.62 + r() * 0.2),
        w * 0.6,
        depth - 1,
      )
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4,
      rise = 0.5 + i * 0.22
    limb(
      new T.Vector3(0, 0.36 + i * 0.065, 0),
      new T.Vector3(Math.cos(a), rise, Math.sin(a)).normalize(),
      0.2,
      0.013,
      2,
    )
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.computeVertexNormals()
  return geo
}

// A tuft of tilted leaf cards around a unit sphere.
function tuft(cards) {
  const pos = [],
    uv = [],
    col = [],
    idx = [],
    m = new T.Matrix4(),
    p = new T.Vector3(),
    spin = new T.Quaternion(),
    q = new T.Quaternion(),
    up = new T.Vector3(0, 0, 1)
  for (let i = 0; i < cards; i++) {
    const y = 1 - (2 * (i + 0.5)) / cards,
      a = i * 2.39996,
      r = Math.sqrt(1 - y * y)
    p.set(r * Math.cos(a), y, r * Math.sin(a))
    q.setFromUnitVectors(up, p)
    // Tilt away from the surface to break up the outline.
    spin.setFromEuler(new T.Euler((rnd() - 0.5) * 1.5, (rnd() - 0.5) * 1.5, rnd() * 6.28))
    const s = 0.72 + rnd() * 0.3
    m.compose(p.multiplyScalar(0.6 + rnd() * 0.14), q.multiply(spin), new T.Vector3(s, s, s))
    const k = 0.82 + rnd() * 0.36,
      warm = 0.94 + rnd() * 0.12
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      p.set(u, v, 0.22 * u * v).applyMatrix4(m)
      pos.push(p.x, p.y, p.z)
      uv.push(u / 2 + 0.5, v / 2 + 0.5)
      col.push(k * warm, k, k / warm)
    }
    idx.push(4 * i, 4 * i + 1, 4 * i + 2, 4 * i, 4 * i + 2, 4 * i + 3)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('normal', new T.Float32BufferAttribute(pos, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  geo.setIndex(idx)
  return geo
}
function flutter(shader) {
  shader.uniforms.wind = wind
  shader.vertexShader =
    'uniform float wind;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vec4 at=instanceMatrix[3];
float gust=.6+.4*sin(wind*.55+at.x*.045+at.z*.03);
transformed+=gust*(.035*sin(wind*1.7+at.x*.7+at.z+vec3(0.,1.7,3.1))+.02*sin(wind*4.3+position.yzx*7.));`,
    )
}
// Leaves in season, twigs in winter. Evergreens keep their leaves.
const cover = (map, uv) => `vec4 leaf=mix(texture2D(${map},${uv}),texture2D(twigs,${uv}),vBare);`
function shed(shader) {
  Object.assign(shader.uniforms, { bare, snow, twigs: { value: twigs() } })
  shader.vertexShader =
    'attribute vec4 crown; uniform float bare; varying float vBare,vTop;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
vBare=crown.w<0.?0.:bare;
vTop=normalize(mat3(instanceMatrix)*position).y;`,
    )
  shader.fragmentShader =
    'uniform sampler2D twigs; uniform float snow; varying float vBare,vTop;\n' + shader.fragmentShader
}
let material, depth, tree, shrub
// Each puff is { x, y, z, w, h, d, turn, color, crown: [x, y, z, radius] }.
export function leafy(scene, puffs, small = false) {
  if (!material) {
    material = new T.MeshLambertMaterial({
      alphaMap: leaves(),
      alphaTest: 0.42,
      alphaToCoverage: true,
      side: T.DoubleSide,
      vertexColors: true,
    })
    material.onBeforeCompile = (shader) => {
      shed(shader)
      flutter(shader)
      // Light the crown as one soft volume with darker leaves inside and below.
      shader.vertexShader = shader.vertexShader.replace(
        '#include <defaultnormal_vertex>',
        `#include <defaultnormal_vertex>
vec3 around=mat3(instanceMatrix)*position;
vec3 out3=crown.xyz+around*abs(crown.w);
transformedNormal=normalMatrix*normalize(normalize(out3+vec3(0.,.12,0.))+.75*normalize(around));
if(bare>0.&&crown.w>0.) vColor.rgb=vec3(.15,.095,.07);
vColor.rgb*=mix(.5,1.06,smoothstep(.3,1.05,length(out3)))*mix(.7,1.06,smoothstep(-.8,.7,out3.y));`,
      )
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <alphamap_fragment>',
          `${cover('alphaMap', 'vAlphaMapUv')}
vec2 dx=dFdx(vAlphaMapUv)*256.,dy=dFdy(vAlphaMapUv)*256.;
// Keep the coverage of distant crowns as the mipmaps average leaves with gaps.
diffuseColor.a*=leaf.g*(1.+mix(.3,.1,vBare)*max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy)))));
// Cards seen edge-on would smear into streaks.
vec3 flat3=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));
diffuseColor.a*=smoothstep(.06,.34,abs(dot(flat3,normalize(vViewPosition))));
diffuseColor.rgb*=.68+.62*leaf.r;
diffuseColor.rgb=mix(diffuseColor.rgb,${SNOW},snow*smoothstep(.1,.75,vTop+(leaf.r-.6)*.7)*mix(.85,.45,vBare));`,
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 normal=normalize(vNormal);\nvec3 nonPerturbedNormal=normal;',
        )
    }
    depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking })
    depth.onBeforeCompile = (shader) => {
      shed(shader)
      flutter(shader)
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <alphamap_fragment>',
        cover('alphaMap', 'vAlphaMapUv') + 'diffuseColor.a*=leaf.g;',
      )
    }
    tree = tuft(13)
    shrub = tuft(9)
  }
  const geo = (small ? shrub : tree).clone()
  const crowns = new Float32Array(puffs.length * 4)
  const m = new T.InstancedMesh(geo, material, puffs.length),
    o = new T.Object3D()
  const trees = new Map()
  let evergreen = small
  puffs.forEach(({ x, y, z, w, h, d = w, turn, color, crown: [a, b, c, r] }, i) => {
    if (!small && !trees.has(a + ' ' + c)) {
      evergreen = color.g > 2.6 * color.r
      trees.set(a + ' ' + c, evergreen ? null : [a, b, c, r / 0.4])
    }
    o.position.set(x, y, z)
    o.rotation.y = turn
    o.scale.set(w, h, d)
    o.updateMatrix()
    m.setMatrixAt(i, o.matrix)
    m.setColorAt(i, color)
    crowns.set([(x - a) / r, (y - b) / r, (z - c) / r, (evergreen ? -1 : 1) / r], i * 4)
  })
  geo.setAttribute('crown', new T.InstancedBufferAttribute(crowns, 4))
  m.customDepthMaterial = depth
  m.castShadow = m.receiveShadow = true
  scene.add(m)
  const shedding = [...trees.values()].filter(Boolean)
  if (shedding.length) {
    skeleton ??= branches()
    bark ??= new T.MeshLambertMaterial({ color: 0x5b3d2d, side: T.DoubleSide, onBeforeCompile: frost })
    const limbs = new T.InstancedMesh(skeleton, bark, shedding.length)
    shedding.forEach(([x, y, z, h], i) => {
      o.position.set(x, y - 0.7 * h, z)
      o.rotation.y = x * 7 + z
      o.scale.setScalar(h)
      o.updateMatrix()
      limbs.setMatrixAt(i, o.matrix)
    })
    limbs.castShadow = limbs.receiveShadow = true
    limbs.computeBoundingSphere()
    // The trunk group is culled as a whole, so hide the bare limbs through their count.
    skeletons.push([limbs, shedding.length])
    scene.add(limbs)
  }
  return m
}

// 255 where blades may grow: painted as grass, and clear of every solid outline.
export function lawnMask(pixels, size, allowed, solids, areas) {
  const n = 2048,
    wide = Math.sqrt(pixels.length / 4),
    k = wide / n
  const covered = canvas(n, (c) => {
    c.scale(n / size, n / size)
    c.translate(size / 2, size / 2)
    c.lineWidth = 0.7
    for (const p of solids) {
      c.beginPath()
      for (const [x, z] of p) c.lineTo(x, z)
      c.closePath()
      c.fill()
      c.stroke()
    }
  })
    .getContext('2d')
    .getImageData(0, 0, n, n).data
  const mask = new Uint8Array(n * n)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      if (covered[4 * (j * n + i) + 3]) continue
      let ok = true
      for (let v = 0; ok && v < k; v++)
        for (let u = 0; ok && u < k; u++) {
          const p = 4 * ((j * k + v) * wide + i * k + u)
          ok = allowed(pixels[p], pixels[p + 1], pixels[p + 2])
        }
      if (ok) mask[j * n + i] = 255
    }
  // The painted edges are blurred, so let the blades grow on up to the surveyed ones.
  for (let pass = 0; pass < 2; pass++) {
    const grown = mask.slice()
    for (let j = 1; j < n - 1; j++)
      for (let i = 1; i < n - 1; i++) {
        const o = j * n + i
        if (grown[o] || !(grown[o - 1] || grown[o + 1] || grown[o - n] || grown[o + n])) continue
        if (covered[4 * o + 3]) continue
        if (areas.verge(((i + 0.5) / n - 0.5) * size, ((j + 0.5) / n - 0.5) * size)) mask[o] = 255
      }
  }
  return mask
}

const REACH = 30,
  NEAR = 12,
  BLADES = 64
export const lawns = []
let patch
// The same square metres of blades follow the player. Every position derives from its world cell,
// so moving the patch only changes blades that have already faded into the ground.
export function lawn(scene, map, size, mask, hilly) {
  if (!patch) {
    patch = new T.InstancedBufferGeometry()
    const pos = [],
      blade = []
    for (let i = 0; i < BLADES; i++) {
      const b = [rnd(), rnd(), rnd() * 6.28, rnd()]
      pos.push(-1, 0, 0, 1, 0, 0, 0, 1, 0)
      blade.push(...b, ...b, ...b)
    }
    // Three layers underfoot, thinning to one in the distance.
    const cells = []
    for (let i = -REACH; i < REACH; i++)
      for (let j = -REACH; j < REACH; j++)
        for (const layer of [0, 1, 2]) if (!layer || Math.hypot(i, j) < NEAR) cells.push([i, j, layer])
    cells.sort((a, b) => Math.hypot(a[0], a[1]) - Math.hypot(b[0], b[1]))
    patch.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    patch.setAttribute('blade', new T.Float32BufferAttribute(blade, 4))
    patch.setAttribute('cell', new T.InstancedBufferAttribute(new Float32Array(cells.flat()), 3))
  }
  const data = (array, n, format, type) => {
    const t = new T.DataTexture(array, n, n, format, type)
    t.needsUpdate = true
    return t
  }
  const smooth = data(mask, Math.sqrt(mask.length), T.RedFormat, T.UnsignedByteType)
  smooth.minFilter = smooth.magFilter = T.LinearFilter
  smooth.unpackAlignment = 1
  const relief = hilly
    ? data(new Float32Array(heights.flat()), heights.length, T.RedFormat, T.FloatType)
    : data(new Float32Array(4), 2, T.RedFormat, T.FloatType)
  const uniforms = {
    wind,
    snow,
    ground: { value: map },
    lawnMask: { value: smooth },
    relief: { value: relief },
    size: { value: size },
    reach: { value: REACH },
    walker: { value: new T.Vector2() },
    grade: { value: new T.Vector3(...(hilly ? GRADE : [1, 1, 1])) },
    night: { value: 0 },
  }
  if (hilly) uniforms.night = night
  const mat = new T.MeshLambertMaterial({ side: T.DoubleSide })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader =
      `attribute vec4 blade; attribute vec3 cell;
uniform float wind,size,reach,snow; uniform vec2 walker; uniform vec3 grade;
uniform sampler2D ground,lawnMask; uniform highp sampler2D relief;
varying vec3 vBlade; varying vec2 vRoot;
float land(vec2 p){
  int n=textureSize(relief,0).x-1;
  vec2 g=clamp((p/size+.5)*float(n),0.,float(n));
  ivec2 i=min(ivec2(g),n-1); vec2 f=g-vec2(i);
  float a=texelFetch(relief,i+ivec2(1,0),0).r,b=texelFetch(relief,i+ivec2(0,1),0).r;
  return f.x+f.y<=1.?texelFetch(relief,i,0).r*(1.-f.x-f.y)+a*f.x+b*f.y
    :texelFetch(relief,i+1,0).r*(f.x+f.y-1.)+a*(1.-f.y)+b*(1.-f.x);
}\n` +
      shader.vertexShader
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);')
        .replace(
          '#include <begin_vertex>',
          `vec2 corner=floor(walker)+cell.xy;
vec2 seed=fract(sin(vec2(dot(corner,vec2(12.99,78.23)),dot(corner,vec2(39.35,11.14)))+cell.z*2.3)*vec2(4375.85,2843.17));
vec2 root=corner+fract(blade.xy+seed);
float away=distance(root,walker);
float grow=smoothstep(.7,1.,textureLod(lawnMask,root/size+.5,0.).r)*(cell.z>0.?1.-smoothstep(5.,${NEAR - 1}.,away):1.-smoothstep(reach*.45,reach-1.,away));
float tall=(.1+.17*blade.w*blade.w)*(.75+.35*sin(root.x*.9+sin(root.y*.7))*sin(root.y*.8))*grow;
tall*=.35+.65*smoothstep(.2,.8,away);
// Only the longest blades stand clear of the snow.
tall*=mix(1.,smoothstep(.55,.95,blade.w)*step(.55,seed.y)*.8,snow);
vec2 dir=vec2(cos(blade.z+seed.x*6.),sin(blade.z+seed.x*6.));
float bow=sin(wind*1.5+root.x*.33+root.y*.24)+.4*sin(wind*3.7+blade.w*6.);
vec2 bend=(dir.yx*vec2(.4,-.4)+vec2(.2,.13)*bow)*tall*position.y;
float wide=position.x*(.011+.009*blade.w)*(1.+away*.07)*step(.02,grow);
vec3 transformed=vec3(root.x+dir.x*wide+bend.x,land(root)+tall*position.y-.01,root.y+dir.y*wide+bend.y);
vec3 soil=textureLod(ground,vec2(root.x/size+.5,.5-root.y/size),0.).rgb;
vRoot=root;
vBlade=soil*grade*mix(mix(.6,.85,away/reach),mix(1.02+.3*blade.w,.92,away/reach),position.y);
vBlade.r*=.92+.3*seed.y*blade.w;
vBlade=mix(vBlade,mix(${SNOW},vec3(.5,.4,.22),position.y),snow);`,
        )
    shader.fragmentShader =
      'varying vec3 vBlade; varying vec2 vRoot; uniform float night;\n' +
      lamplight +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          'diffuseColor.rgb=vBlade; totalEmissiveRadiance+=vBlade*lamplight(vRoot);',
        )
        .replace(
          '#include <normal_fragment_begin>',
          'vec3 normal=normalize(vNormal);\nvec3 nonPerturbedNormal=normal;',
        )
  }
  const m = new T.Mesh(patch, mat)
  m.frustumCulled = false
  m.receiveShadow = true
  scene.add(m)
  lawns[hilly ? 0 : 1] = { m, uniforms }
}
const touch = globalThis.matchMedia?.('(pointer: coarse)').matches
// Advance the breeze and keep the blades around the player. Low quality has none.
export function foliage(time, x, z, quality = 2) {
  wind.value = time
  for (const [limbs, count] of skeletons) limbs.count = bare.value ? count : 0
  const grass = lawns[onWest ? 1 : 0]
  if (!grass) return
  const reach = quality < 1 ? 0 : quality < 2 || touch ? 20 : REACH
  grass.m.visible = reach > 0
  patch.instanceCount = Math.floor(Math.PI * (reach * reach + 2 * NEAR * NEAR))
  grass.uniforms.reach.value = reach
  grass.uniforms.walker.value.set(x, z)
}

// Move the shadow map in whole texels, so edges hold still while the player walks.
const across = new T.Vector3(),
  above = new T.Vector3(),
  at = new T.Vector3()
export function followSun(sun, dir, x, y, z) {
  const { right, left } = sun.shadow.camera,
    texel = (right - left) / sun.shadow.mapSize.x
  across.crossVectors(sun.up, dir).normalize()
  above.crossVectors(dir, across)
  at.set(x, y, z)
  const u = at.dot(across),
    v = at.dot(above)
  at.addScaledVector(across, Math.round(u / texel) * texel - u)
  at.addScaledVector(above, Math.round(v / texel) * texel - v)
  sun.target.position.copy(at)
  sun.position.copy(at).addScaledVector(dir, 118)
}
