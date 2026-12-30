import * as T from 'three'
import { survey, surveyGlsl, STREET, WALK, YARD } from './survey.js'
import { onWest, randGen, segmentDistance } from './map.js'
import { lamplight, night } from './foliage.js'
import { paint } from './mesh.js'
import { frost, snow, snowyMap } from './winter.js'

// Fine detail lies within this many metres of the camera. The painted map takes over beyond it.
const NEAR = 55,
  FAR = 95
const KERB = 0.34
// 0 on Low quality, which keeps the crisp edges but leaves out the slabs.
const slabs = { value: 1 }
let grit
function gritMap() {
  if (grit) return grit
  const n = 256,
    data = new Uint8Array(n * n),
    r = randGen(61)
  for (let i = 0; i < n * n; i++) data[i] = 70 + 120 * r() + (r() < 0.05 ? 60 : 0)
  grit = new T.DataTexture(data, n, n, T.RedFormat)
  grit.wrapS = grit.wrapT = T.RepeatWrapping
  grit.magFilter = T.LinearFilter
  grit.minFilter = T.LinearMipmapLinearFilter
  grit.generateMipmaps = true
  grit.anisotropy = 4
  grit.needsUpdate = true
  return grit
}
// Replaces the plain map lookup of a ground material. After it, diffuseColor holds the ground and
// street, walkway and yard say how many metres inside each the fragment lies (negative outside).
// snowEdge is the share of drifted snow for snowGround().
// Anything that wets, polishes or covers the paving can read them later in the same shader.
export const pave = `
float street,walkway,yard,snowEdge;
{
  float away=length(vViewPosition),far=smoothstep(${NEAR}.,${FAR}.,away);
  vec4 plain=texture2D(map,vMapUv);
  diffuseColor*=plain;
  vec2 px=dFdx(groundXZ),py=dFdy(groundXZ),ux=dFdx(vMapUv),uy=dFdy(vMapUv);
  vec3 here=surveyAt(groundXZ).xyz;
  street=here.x; walkway=here.y; yard=here.z;
  vec3 soft=max(fwidth(here)*.75,.004);
  // Snow is ploughed off walks and streets and lies in banks along their sides.
  snowEdge=max(walkway,street)>-.1?.62*(1.-smoothstep(.0,.8,max(walkway,street))):grassAt(textureLod(map,vMapUv,4.).rgb);
  if(far<1.){
    float texel=surveySize.x/surveySize.y,push=surveySize.x/2700.;
    vec3 east=surveyAt(groundXZ+vec2(texel,0.)).xyz-here,south=surveyAt(groundXZ+vec2(0.,texel)).xyz-here;
    vec2 gs=vec2(east.x,south.x),gw=vec2(east.y,south.y),gy=vec2(east.z,south.z);
    gs/=max(length(gs),.05); gw/=max(length(gw),.05); gy/=max(length(gy),.05);
    vec2 toMap=vec2(1.,-1.)/surveySize.x;
    // Take each colour from well inside its own area, where the painted map has no blur.
    vec2 spot=groundXZ-gs*max(0.,push+rims.y+street);
    float ragged=(texture2D(grit,groundXZ*.045).r+texture2D(grit,groundXZ*.017).r-1.)*.16;
    float paved=smoothstep(-soft.y,soft.y,walkway+ragged*.35*(1.-smoothstep(1.,3.,soft.y*30.)));
    vec3 c=vec3(0.);
    float worn=.8+.2*(texture2D(grit,groundXZ*.011).r+texture2D(grit,groundXZ.yx*.0043).r);
    if(paved<1.){
      vec2 q=spot-gw*max(0.,push+rims.x+walkway);
      c=textureGrad(map,vMapUv+(q-gy*max(0.,push+yard)-groundXZ)*toMap,ux,uy).rgb;
      if(yard>-soft.z) c=mix(c,textureGrad(map,vMapUv+(q+gy*max(0.,push-yard)-groundXZ)*toMap,ux,uy).rgb,smoothstep(-soft.z,soft.z,yard));
      if(yard>0.) c*=worn;
      // Between two walks, or a walk and a street, there may be no clean lawn to sample, so fall back on its plain colour.
      if(walkway>-push-rims.x&&yard<0.){
        vec2 lost=smoothstep(-rims.yx-.25,-rims.yx*.5,surveyAt(q).xy);
        c=mix(c,turf,max(lost.x,lost.y));
      }
      c*=1.-.2*smoothstep(-.3,.0,walkway);
    }
    if(paved>0.){
      vec3 s=textureGrad(map,vMapUv+(spot+gw*max(0.,push-walkway)-groundXZ)*toMap,ux,uy).rgb;
      // Slabs run across the walk, or in a grid on wide plazas, and melt away with distance.
      float pale=smoothstep(.34,.5,s.g)*paving;
      if(pale>0.){
        float turn=texelFetch(survey,ivec2((groundXZ/surveySize.x+.5)*surveySize.y),0).a*2.;
        float plaza=step(1.,turn);
        turn=fract(turn)*3.14159;
        vec2 along=vec2(cos(turn),sin(turn)),side=vec2(-along.y,along.x);
        vec2 at=vec2(dot(groundXZ,along),dot(groundXZ,side))/1.6;
        vec2 wide=vec2(abs(dot(px,along))+abs(dot(py,along)),abs(dot(px,side))+abs(dot(py,side)))+.001;
        vec2 gap=(.5-abs(fract(at)-.5))*1.6;
        vec2 joint=(1.-smoothstep(vec2(.012),.024+wide,gap))*.045/(.045+wide);
        joint.y*=plaza;
        vec2 slab=floor(at);
        slab.y=mix(floor(turn*40.),slab.y,plaza);
        float tone=fract(sin(dot(slab,vec2(12.99,78.23)))*4375.85)-.5;
        s*=1.+pale*(tone*.11*(1.-smoothstep(.3,.9,max(wide.x,wide.y)))-.34*max(joint.x,joint.y));
        s*=1.+pale*.1*(1.-smoothstep(.1,.13+soft.y,walkway));
      }
      c=mix(c,s,paved);
    }
    // Kerb stones and the gutter, then clean asphalt. Its lines are laid on top as sharp decals.
    c=mix(c,vec3(.63,.57,.48),smoothstep(-${KERB}-soft.x,-${KERB}+soft.x,street));
    vec3 road=tar*(1.-.2*(1.-smoothstep(.05,.45,street)));
    road*=worn;
    // Low quality has no decals, so it keeps the lines of the painted map.
    if(paving<.5) road=mix(road,plain.rgb,smoothstep(0.,push,street));
    c=mix(c,road,smoothstep(-soft.x,soft.x,street));
    c*=.94+.13*texture2D(grit,groundXZ*1.7).r;
    diffuseColor.rgb=mix(c,plain.rgb,far);
  }
}
`
export const paveUniforms =
  surveyGlsl + 'uniform sampler2D grit; uniform vec2 rims; uniform vec3 tar,turf; uniform float paving;\n'
// rims are the widths of the painted borders beside a walk and a street, which the shader hides.
export function setPaving(shader, field, tar, turf, rims = [0, 0]) {
  Object.assign(shader.uniforms, {
    survey: { value: field.map },
    surveySize: { value: new T.Vector2(field.size, field.n) },
    grit: { value: gritMap() },
    tar: { value: new T.Color(tar) },
    turf: { value: new T.Color(turf) },
    rims: { value: new T.Vector2(...rims) },
    paving: slabs,
  })
}

// The same paving for a flat ground that is only a painted map and snow, as on West Campus.
export const pavedMap = (field, tar, turf) => (shader) => {
  snowyMap(shader)
  setPaving(shader, field, tar, turf)
  shader.fragmentShader =
    '#define PAVED\n' +
    paveUniforms +
    shader.fragmentShader.replace(
      '#include <map_fragment>',
      'vec2 groundXZ=(vMapUv-.5)*vec2(1.,-1.)*surveySize.x;' + pave,
    )
}

// Streets, walks and yards together, then the kerbs and the paint that belong to them.
const patches = []
// The surveys of the main and the west campus.
export const surveys = []
// Their manhole covers, which steam in the cold.
export const manholes = [[], []]
// Runs a material's lights and lamplight, and lets thin things on the ground win the depth test:
// each point slides a little toward the eye along its own line of sight, so it never moves on screen.
function groundMaterial(options, main, extra) {
  return new T.MeshLambertMaterial({
    vertexColors: true,
    ...options,
    // Both campuses run through the same callback, but only the main one has lamplight.
    customProgramCacheKey: () => 'ground' + !!main + !!extra,
    onBeforeCompile(shader) {
      Object.assign(shader.uniforms, { night, snow })
      extra?.(shader)
      shader.vertexShader =
        'varying vec2 vSpot;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\nvSpot=(modelMatrix*vec4(transformed,1.)).xz;' +
            (options.transparent ? 'mvPosition.xyz*=.994; gl_Position=projectionMatrix*mvPosition;' : ''),
        )
      shader.fragmentShader =
        'varying vec2 vSpot;' +
        (main ? 'uniform float night;' + lamplight : '') +
        (options.transparent ? 'uniform float snow;\n' : '\n') +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          (options.transparent
            ? `diffuseColor.a*=(1.-.5*snow)*(1.-smoothstep(${NEAR}.,${FAR}.,length(vViewPosition)));\n`
            : 'diffuseColor.rgb*=1.-.3*(1.-smoothstep(.015,.03+fwidth(vUv0),.5*1.5-abs(fract(vUv0/1.5)-.5)*1.5))*.05/(.05+fwidth(vUv0));\n') +
            (main ? 'totalEmissiveRadiance+=diffuseColor.rgb*lamplight(vSpot);' : ''),
        )
    },
  })
}
// Sort quads into squares of the campus, so that only those near the player are drawn.
function patchwork(cell = 60) {
  const cells = new Map()
  return {
    at(x, z) {
      const key = Math.floor(x / cell) * 1000 + Math.floor(z / cell)
      if (!cells.has(key))
        cells.set(key, {
          pos: [],
          nor: [],
          uv: [],
          col: [],
          idx: [],
          x: Math.floor(x / cell),
          z: Math.floor(z / cell),
        })
      return cells.get(key)
    },
    mesh(scene, material, main) {
      for (const { pos, nor, uv, col, idx, x, z } of cells.values()) {
        const geo = new T.BufferGeometry()
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
        geo.setAttribute('color', new T.Float32BufferAttribute(col, 3))
        geo.setIndex(idx)
        geo.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
        const m = new T.Mesh(geo, material)
        m.receiveShadow = true
        m.visible = false
        scene.add(m)
        patches.push({
          m,
          main,
          x: (x + 0.5) * cell,
          z: (z + 0.5) * cell,
          reach: FAR + cell * 0.71,
        })
      }
    },
  }
}
// Show what lies near the player. Low quality drops the kerbs, decals and slabs.
export function pavingDetail(x, z, quality) {
  const fine = quality >= 1
  slabs.value = Number(fine)
  for (const p of patches) p.m.visible = fine && !!p.main !== onWest && Math.hypot(p.x - x, p.z - z) < p.reach
}

const cellOf = (i) => [(i % 4) / 4, 1 - Math.floor(i / 4) / 4]
const PAINT = 0,
  MANHOLE = 1,
  DRAIN = 2,
  PATCH = 3,
  CRACK = 6
let atlas
function roadwork() {
  if (atlas) return atlas
  const r = randGen(907)
  atlas = paint(1024, (c) => {
    const cell = (i, fn) => {
      c.save()
      c.translate((i % 4) * 256 + 128, Math.floor(i / 4) * 256 + 128)
      c.beginPath()
      c.rect(-126, -126, 252, 252)
      c.clip()
      fn()
      c.restore()
    }
    // Road paint, a little worn. It fills its cell, so stripes keep straight sides.
    cell(PAINT, () => {
      c.fillStyle = '#fff'
      c.fillRect(-128, -128, 256, 256)
      c.globalCompositeOperation = 'destination-out'
      for (let i = 0; i < 260; i++) {
        c.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.3})`
        c.fillRect(r() * 256 - 128, r() * 256 - 128, 2 + r() * 12, 1 + r() * 4)
      }
    })
    cell(MANHOLE, () => {
      const disc = (R, k) => {
        c.fillStyle = k
        c.beginPath()
        c.arc(0, 0, R, 0, 7)
        c.fill()
      }
      disc(118, '#5d5a5e')
      disc(104, '#38363c')
      disc(98, '#75706d')
      c.fillStyle = '#4c494d'
      for (let i = -4; i <= 4; i++)
        for (let j = -4; j <= 4; j++) if (Math.hypot(i, j) < 4.3) c.fillRect(i * 20 - 6, j * 20 - 6, 12, 12)
    })
    cell(DRAIN, () => {
      c.fillStyle = '#6d696b'
      c.fillRect(-120, -80, 240, 160)
      c.fillStyle = '#211f26'
      for (let i = 0; i < 8; i++) c.fillRect(-106 + i * 27, -66, 16, 132)
    })
    for (let i = 0; i < 3; i++)
      cell(PATCH + i, () => {
        const w = 112 - i * 8,
          h = [70, 100, 52][i]
        c.fillStyle = ['#6b686dd0', '#7a767ab0', '#625f66c0'][i]
        c.beginPath()
        c.moveTo(-w, -h + 6)
        c.lineTo(w - 9, -h)
        c.lineTo(w, h - 5)
        c.lineTo(-w + 7, h)
        c.closePath()
        c.fill()
        c.strokeStyle = '#4b484eb0'
        c.lineWidth = 6
        c.stroke()
      })
    for (let i = 0; i < 4; i++)
      cell(CRACK + i, () => {
        c.lineCap = c.lineJoin = 'round'
        const run = (x, y, a, n, w) => {
          c.strokeStyle = '#47444b88'
          c.lineWidth = w
          c.beginPath()
          c.moveTo(x, y)
          for (let j = 0; j < n; j++) {
            a += (r() - 0.5) * 1.1
            x += Math.cos(a) * 17
            y += Math.sin(a) * 17 - y * 0.05
            c.lineTo(x, y)
            if (w > 3 && r() < 0.28) {
              c.stroke()
              run(x, y, a + (r() < 0.5 ? 1 : -1), 3 + r() * 4, 2.5)
              c.strokeStyle = '#47444b88'
              c.lineWidth = w
              c.beginPath()
              c.moveTo(x, y)
            }
          }
          c.stroke()
        }
        run(-116, r() * 40 - 20, 0, 14, 5)
      })
  })
  return atlas
}
const cross = (a, b, c, d) => {
  if (Math.max(a[0], b[0]) < Math.min(c[0], d[0]) || Math.max(c[0], d[0]) < Math.min(a[0], b[0])) return
  const rx = b[0] - a[0],
    rz = b[1] - a[1],
    sx = d[0] - c[0],
    sz = d[1] - c[1],
    k = rx * sz - rz * sx
  // Only paths that meet the street nearly square on.
  if (Math.abs(k) < 0.8 * Math.hypot(rx, rz) * Math.hypot(sx, sz)) return
  const t = ((c[0] - a[0]) * sz - (c[1] - a[1]) * sx) / k,
    u = ((c[0] - a[0]) * rz - (c[1] - a[1]) * rx) / k
  if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [a[0] + t * rx, a[1] + t * rz]
}
const straight = (points, fn) => {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      dx = points[i][0] - a,
      dz = points[i][1] - b,
      l = Math.hypot(dx, dz)
    if (l > 0.05) fn(a, b, dx / l, dz / l, l, i)
  }
}
// roads: [width, points]. height gives the ground, clear says whether a spot is open.
// zebras: [x, z, length across the street, depth, direction of the traffic].
export function streetworks(roads, { size, main, height, clear, zebras = [], crossing, stripes = [] }) {
  const field = survey(size),
    half = size / 2 - 4
  const streets = roads.filter(([w]) => w >= 6),
    paths = roads.filter(([w]) => w < 6)
  for (const [w, p] of streets) field.line(STREET, w, p)
  for (const [w, p] of paths) field.line(WALK, w, p)
  const crossings = zebras.slice()
  for (const [w, p] of paths)
    if (w <= crossing)
      for (const [W, q] of streets)
        if (W >= 6.5)
          for (let i = 1; i < p.length; i++)
            for (let j = 1; j < q.length; j++) {
              const at = cross(p[i - 1], p[i], q[j - 1], q[j])
              if (!at || Math.max(...at.map(Math.abs)) > half) continue
              if (crossings.some(([x, z]) => Math.hypot(x - at[0], z - at[1]) < 5)) continue
              crossings.push([...at, W, 2.6, Math.atan2(q[j][1] - q[j - 1][1], q[j][0] - q[j - 1][0])])
            }
  // Sort the crossings into 20 m strips. Every kerb stone asks about them.
  const strips = new Map()
  for (const c of crossings)
    for (let i = -1; i <= 1; i++) {
      const k = Math.floor(c[0] / 20) + i
      if (!strips.has(k)) strips.set(k, [])
      strips.get(k).push(c)
    }
  const near = (x, z, r) =>
    strips.get(Math.floor(x / 20))?.some(([a, b, w]) => Math.hypot(a - x, b - z) < r + w * 0.4)

  const paintwork = [],
    r = randGen(88)
  // A flat rectangle: middle, direction, length along it, width, picture and colour.
  const lay = (x, z, dx, dz, l, w, cell, colour) => paintwork.push([x, z, dx, dz, l, w, cell, colour])
  const yellow = 0xf6c65c,
    ivory = 0xf6efdf
  for (const [x, z, across, depth, angle] of crossings) {
    const dx = Math.cos(angle),
      dz = Math.sin(angle),
      n = Math.floor((across - 0.7) / 1.1)
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) * 1.1
      lay(x - dz * s, z + dx * s, dx, dz, depth, 0.58, PAINT, ivory)
    }
  }
  const boxes = streets.map(([W, q]) => {
    const xs = q.map((a) => a[0]),
      zs = q.map((a) => a[1])
    return [W, q, Math.min(...xs) - W, Math.min(...zs) - W, Math.max(...xs) + W, Math.max(...zs) + W]
  })
  for (const [w, p] of streets) {
    // Other streets that turn off here. The centre line breaks for them.
    const junction = (x, z, dx, dz) =>
      boxes.some(
        ([W, q, x0, z0, x1, z1]) =>
          q !== p &&
          x > x0 &&
          x < x1 &&
          z > z0 &&
          z < z1 &&
          q.some((b, i) => {
            if (!i || segmentDistance(x, z, q[i - 1], b) > W / 2 + 1.5) return false
            const u = b[0] - q[i - 1][0],
              v = b[1] - q[i - 1][1]
            return Math.abs(u * dz - v * dx) > 0.5 * Math.hypot(u, v)
          }),
      )
    let run = 0
    straight(p, (a, b, dx, dz, l) => {
      const at = (s, side) => [a + dx * s - dz * side, b + dz * s + dx * side]
      if (w >= 7 || !main)
        for (let s = Math.ceil((run - 1.8) / 8.7) * 8.7 + 1.8 - run; s < l; s += 8.7) {
          const span = Math.min(3.7, 2 * s + 0.4, 2 * (l - s) + 0.4),
            [x, z] = at(s, 0)
          if (s < 0 || span < 1 || near(x, z, 3) || junction(x, z, dx, dz)) continue
          lay(x, z, dx, dz, span, 0.17, PAINT, yellow)
        }
      for (let s = 7 - (run % 7); s < l; s += 7) {
        const kind = r(),
          side = (r() - 0.5) * (w - 2.6),
          turn = r() * 0.5 - 0.25
        if (kind > 0.62) continue
        const [x, z] = at(s, side),
          tx = dx * Math.cos(turn) - dz * Math.sin(turn),
          tz = dz * Math.cos(turn) + dx * Math.sin(turn)
        if (near(x, z, 2.5)) continue
        if (kind < 0.07) {
          lay(x, z, dx, dz, 0.84, 0.84, MANHOLE, 0xffffff)
          manholes[main ? 0 : 1].push([x, z])
        } else if (kind < 0.26) lay(x, z, dx, dz, 2.4 + r() * 2, 2.4, PATCH + Math.floor(r() * 3), 0xffffff)
        else lay(x, z, tx, tz, 2 + r() * 2.2, 2.4, CRACK + Math.floor(r() * 4), 0xffffff)
      }
      for (let s = 21 - (run % 42); s < l; s += 42)
        for (const side of [-1, 1]) {
          const [x, z] = at(s, side * (w / 2 - 0.36))
          if (s > 1 && field.at(x, z, STREET) < 0.6 && !near(x, z, 2))
            lay(x, z, dx, dz, 0.8, 0.8, DRAIN, 0xffffff)
        }
      run += l
    })
  }
  for (const [x, z, dx, dz, l, w, colour = 0xf0dfa9] of stripes) lay(x, z, dx, dz, l, w, PAINT, colour)

  // Kerbs stand along both sides of a street and dip wherever a walk, a crossing, a yard or
  // another street meets it. They are scenery: the walking height and collisions stay as they were.
  function kerbs() {
    const works = patchwork(),
      shade = new T.Color(0xd9d0c2)
    for (const [w, p] of streets)
      for (const side of [-1, 1]) {
        let run = 0
        straight(p, (a, b, dx, dz, l) => {
          const turn = Math.atan2(dz, dx)
          const stone = (s) => {
            const point = (o) => [a + dx * s - dz * side * (w / 2 + o), b + dz * s + dx * side * (w / 2 + o)],
              [x, z] = point(KERB / 2)
            const up =
              Math.max(Math.abs(x), Math.abs(z)) < half &&
              field.at(x, z, STREET) < -0.08 &&
              field.at(x, z, YARD) < -0.3 &&
              (field.at(x, z, WALK) < -0.35 || Math.abs(Math.sin(field.heading(x, z) - turn)) < 0.4) &&
              !near(x, z, 2) &&
              clear(x, z)
            return { up, point, s, x, z }
          }
          const n = Math.max(1, Math.round(l / 2)),
            row = [stone(0)]
          for (let i = 1; i <= n; i++) {
            const from = row.at(-1),
              to = stone((l * i) / n)
            if (from.up !== to.up) {
              // Close in on the spot where the kerb ends and drop it over a short ramp.
              let high = from.up ? from : to,
                low = from.up ? to : from
              for (let k = 0; k < 4; k++) {
                const mid = stone((high.s + low.s) / 2)
                if (mid.up) high = mid
                else low = mid
              }
              const end = { ...high, up: false },
                ramp = stone(high.s + Math.sign(from.up ? -1 : 1) * 0.4)
              const room = ramp.s > from.s && ramp.s < to.s ? [ramp] : []
              row.push(...(from.up ? [...room, end] : [end, ...room]))
            }
            row.push(to)
          }
          row.forEach((now, i) => {
            const last = row[i - 1]
            if (last && (now.up || last.up)) {
              const { pos, nor, uv, col, idx } = works.at(now.x, now.z)
              for (const e of [last, now]) e.y ??= height(e.x, e.z)
              const o = pos.length / 3
              for (const e of [last, now]) {
                const h = e.y + (e.up ? 0.1 : -0.03)
                // Front, slanted edge, top and back.
                for (const [out, y, across, rise] of [
                  [0, e.y - 0.08, -0.98, 0.2],
                  [0.02, h - 0.025, -0.98, 0.2],
                  [0.02, h - 0.025, -0.6, 0.8],
                  [0.055, h, -0.6, 0.8],
                  [0.055, h, 0, 1],
                  [KERB, h, 0, 1],
                  [KERB, h, 0.98, 0.2],
                  [KERB + 0.02, e.y - 0.08, 0.98, 0.2],
                ]) {
                  const [u, v] = e.point(out)
                  pos.push(u, y, v)
                  nor.push(-dz * side * across, rise, dx * side * across)
                  uv.push(run + e.s, 0)
                  col.push(shade.r, shade.g, shade.b)
                }
              }
              for (let f = 0; f < 8; f += 2) {
                const q = [o + f, o + f + 1, o + f + 9, o + f + 8]
                if (side < 0) q.reverse()
                idx.push(q[0], q[1], q[2], q[0], q[2], q[3])
              }
            }
          })
          run += l
        })
      }
    return works
  }
  return {
    field,
    // Draw the same lines on the painted map for the distance, where the decals have faded.
    paint(c) {
      for (const [x, z, dx, dz, l, w, cell, colour] of paintwork)
        if (cell === PAINT) {
          c.fillStyle = '#' + colour.toString(16)
          c.beginPath()
          for (const [u, v] of [
            [-l, -w],
            [l, -w],
            [l, w],
            [-l, w],
          ])
            c.lineTo(x + (dx * u - dz * v) / 2, z + (dz * u + dx * v) / 2)
          c.fill()
        }
    },
    build(scene) {
      field.map = field.texture()
      surveys[main ? 0 : 1] = field
      kerbs().mesh(
        scene,
        groundMaterial({}, main, (shader) => {
          shader.vertexShader =
            'varying float vUv0;\n' +
            shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvUv0=uv.x;')
          frost(shader)
          shader.fragmentShader = 'varying float vUv0;\n' + shader.fragmentShader
        }),
        main,
      )
      // Car parks are patched and cracked too.
      for (let i = 0; i < 9000; i++) {
        const x = (r() * 2 - 1) * half,
          z = (r() * 2 - 1) * half,
          angle = r() * 6.283
        if (field.at(x, z, YARD) < 1.7 || field.at(x, z, STREET) > -1 || field.at(x, z, WALK) > -1) continue
        const cell = r() < 0.35 ? PATCH + Math.floor(r() * 3) : CRACK + Math.floor(r() * 4)
        lay(x, z, Math.cos(angle), Math.sin(angle), 2 + r() * 2, 2.4, cell, 0xffffff)
      }
      // Paint goes over the repairs.
      paintwork.sort((a, b) => Number(a[6] === PAINT) - Number(b[6] === PAINT))
      const works = patchwork(),
        colour = new T.Color()
      for (const [x, z, dx, dz, l, w, cell, k] of paintwork) {
        if (Math.abs(x) > half || Math.abs(z) > half) continue
        const { pos, nor, uv, col, idx } = works.at(x, z),
          [cu, cv] = cellOf(cell),
          o = pos.length / 3
        colour.set(k)
        for (const [u, v] of [
          [-1, 1],
          [1, 1],
          [1, -1],
          [-1, -1],
        ]) {
          const X = x + (dx * u * l - dz * v * w) / 2,
            Z = z + (dz * u * l + dx * v * w) / 2
          pos.push(X, height(X, Z) + 0.012, Z)
          uv.push(cu + 0.125 + u * 0.12, cv - 0.125 - v * 0.12)
          col.push(colour.r, colour.g, colour.b)
          nor.push(0, 1, 0)
        }
        idx.push(o, o + 1, o + 2, o, o + 2, o + 3)
      }
      works.mesh(scene, groundMaterial({ map: roadwork(), transparent: true, depthWrite: false }, main), main)
    },
  }
}
export { STREET, WALK, YARD }
