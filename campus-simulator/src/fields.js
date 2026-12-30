import { tindall } from './snowRules.js'
import { Vector3, Vector4 } from 'three'
import { batch, paint } from './mesh.js'
import { GRADE } from './foliage.js'
import { floodAt, lampUniforms, lamplight, lantern } from './night.js'
import { snow, snowNoise, snowGround, lawnAt } from './winter.js'
import { wetGround } from './shine.js'
import { addBlock, ground } from './map.js'
import { pave, paveUniforms, setPaving } from './paving.js'

// Outlined varsity Q, in the same local coordinates for the turf and the ARC fascia.
export function gaels(c, x, y, w) {
  c.save()
  c.translate(x, y)
  c.scale(w / 116, w / 116)
  c.translate(-58, -73)
  const letter = new Path2D(
    'M 46 9 L 94 9 L 110 30 L 97 104 L 89 111 L 95 118 L 70 138 L 56 124 L 27 124 L 7 102 L 20 30 Z M54 39 L44 96 L47 96 L70 77 L77 39 Z',
  )
  for (const [color, width] of [
    ['#081f43', 14],
    ['#b51d38', 6],
  ]) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(letter)
  }
  c.fillStyle = '#ffbf12'
  c.fill(letter, 'evenodd')
  c.fillStyle = '#fff6d0'
  c.fill(
    new Path2D(
      'M53 16 L91 16 L104 32 L92 100 L85 106 L78 98 L85 101 L89 98 L100 33 L89 20 Z M27 46 L17 99 L31 115 L59 115 L68 124 L57 119 L29 119 L13 100 Z',
    ),
  )
  c.restore()
}
const sites = [
  { x: 39.4, z: 109.8, angle: -0.043, rugby: true },
  { ...tindall, rugby: false },
]
function local(s, u, v) {
  const a = Math.cos(s.angle),
    b = Math.sin(s.angle)
  return [s.x + a * u - b * v, s.z + b * u + a * v]
}
export function onTrack(x, z, margin = 0) {
  const s = sites[1],
    a = Math.cos(s.angle),
    b = Math.sin(s.angle)
  const u = (x - s.x) * a + (z - s.z) * b,
    v = (z - s.z) * a - (x - s.x) * b
  return Math.hypot(Math.max(0, Math.abs(u) - 34), v) < 37 + margin
}
export const trackRing = Array.from({ length: 48 }, (_, i) => {
  const a = (i * Math.PI) / 24
  return local(sites[1], 34 * Math.sign(Math.cos(a)) + 37 * Math.cos(a), 37 * Math.sin(a))
})
function drawTurf(c, rugby) {
  c.translate(1024, 640)
  c.scale(12.8, 12.8)
  function line(x, y, u, v, w = 0.135, k = '#fffde9') {
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(u, v)
    c.lineWidth = w
    c.strokeStyle = k
    c.stroke()
  }
  function circle(x, y, r, a = 0, b = 2 * Math.PI) {
    c.beginPath()
    c.arc(x, y, r, a, b)
    c.stroke()
  }
  function grass(x, y) {
    for (let j = -10; j < 10; j++) {
      c.fillStyle = j % 2 ? '#53853d' : '#588d41'
      c.fillRect((x * j) / 10, -y, x / 10 + 0.02, y * 2)
    }
  }
  if (rugby) {
    grass(58, 38)
    c.strokeStyle = '#fffbe9'
    c.lineWidth = 0.16
    c.strokeRect(-50, -35, 100, 70)
    c.strokeRect(-57, -35, 114, 70)
    line(0, -35, 0, 35)
    for (let s of [-1, 1]) {
      line(s * 28, -35, s * 28, 35)
      c.setLineDash([5, 5])
      line(s * 10, -32.5, s * 10, 32.5)
      for (let v of [20, 30]) line(-47.5, v * s, 47.5, v * s)
      c.setLineDash([])
      for (let v of [-30, -20, -4, 4, 20, 30]) line(s * 45, v - 2.5, s * 45, v + 2.5)
      gaels(c, 33.2 * s, 0, 7.6)
    }
    line(-0.65, 0, 0.65, 0)
  } else {
    for (let i = 0; i < 4; i++) {
      let r = 36.8 - 1.17 * i
      c.beginPath()
      c.roundRect(-34 - r, -r, 68 + 2 * r, r * 2, r)
      c.fillStyle = i === 3 ? '#497a38' : '#b65b46'
      c.fill()
      c.strokeStyle = '#fff5cf'
      c.lineWidth = 0.095
      c.stroke()
    }
    for (let j = 0; j < 5; j++) line(19 + j, 33.3, 19 + j, 36.8, 0.11)
    grass(51, 27.5)
    c.strokeStyle = '#fffde9'
    c.lineWidth = 0.15
    c.strokeRect(-50, -27, 100, 54)
    line(0, -27, 0, 27)
    circle(0, 0, 9.15)
    for (const side of [-1, 1]) {
      c.save()
      if (side < 0) c.rotate(Math.PI)
      c.strokeStyle = '#fffde9'
      c.lineWidth = 0.13
      c.strokeRect(33.5, -20.16, 16.5, 40.32)
      c.strokeRect(44.5, -9.16, 5.5, 18.32)
      circle(39, 0, 9.15, Math.PI - 0.92, Math.PI + 0.92)
      circle(39, 0, 0.18)
      for (let i = 1; i < 55; i++) {
        const u = (i * 50) / 55
        if (!(i % 5)) line(u, -26.95, u, 26.95, 0.09, '#ffe79ba1')
        for (let v of [-25.8, -8.3, 8.3, 25.8]) line(u, v - 0.34, u, v + 0.34, 0.095, '#fff8dc')
      }
      c.translate(55, 0)
      c.rotate(Math.PI / 2)
      c.fillStyle = '#10284b'
      c.fillRect(-17, -3, 34, 6)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '900 italic 6.4px Arial'
      c.scale(1.14, 1)
      c.strokeStyle = '#bd2038'
      c.lineWidth = 0.31
      c.strokeText('QUEEN’S', 0, 0.32, 28)
      c.fillStyle = '#ffbf23'
      c.fillText('QUEEN’S', 0, 0.32, 28)
      c.restore()
    }
    c.rotate(Math.PI)
    gaels(c, 0, 0, 11.6)
  }
}
// Project the two high-resolution decals onto the terrain itself so lines stay flush on slopes.
export function applyTurf(mat, detail, areas, asphalt, grass) {
  const textures = sites.map((s) => paint(2048, (c) => drawTurf(c, s.rugby), 1280))
  mat.onBeforeCompile = (shader) => {
    Object.assign(lampUniforms(shader), {
      detail: { value: detail },
      grade: { value: new Vector3(...GRADE) },
      snow,
    })
    setPaving(shader, areas, asphalt, grass, [0.31, 0.5])
    let declarations =
      'uniform sampler2D detail; uniform vec3 grade;\n' +
      lamplight +
      paveUniforms +
      snowNoise +
      snowGround +
      lawnAt
    let surface =
      `vec2 groundXZ=(vMapUv-.5)*vec2(1200.,-1200.);
` + pave
    sites.forEach(({ x, z, angle }, i) => {
      const key = 'turf' + i
      shader.uniforms[key] = { value: textures[i] }
      shader.uniforms[key + 'Frame'] = { value: new Vector4(x, z, Math.cos(angle), Math.sin(angle)) }
      declarations += 'uniform sampler2D ' + key + '; uniform vec4 ' + key + 'Frame;\n'
      surface +=
        '{vec4 f=' +
        key +
        'Frame;vec2 p=groundXZ-f.xy;vec2 uv=.5+vec2(dot(p,f.zw),dot(p,vec2(-f.w,f.z)))/vec2(160.,-100.);vec4 turf=texture2D(' +
        key +
        ',uv); diffuseColor.rgb=mix(diffuseColor.rgb,turf.rgb,turf.a);}\n'
    })
    shader.fragmentShader =
      declarations +
      shader.fragmentShader.replace(
        '#include <map_fragment>',
        surface +
          `
float lawn=lawnAt(diffuseColor.rgb);
float turfed=grassAt(diffuseColor.rgb);
vec3 grain=texture2D(detail,groundXZ*.37).rgb;
float patches=sin(groundXZ.x*.14+sin(groundXZ.y*.21))*sin(groundXZ.y*.12+cos(groundXZ.x*.19));
float mowing=sin((groundXZ.x+groundXZ.y*.32)*.46);
// Paving gets a fine aggregate and broad weathering in place of the blades.
float grit=texture2D(detail,groundXZ*.83).g+texture2D(detail,groundXZ.yx*.09).g;
// street, walkway and yard from pave() stay in scope here for wet or polished paving.
diffuseColor.rgb*=mix(vec3(.74+grit*.36+patches*.03),grain*1.27*grade,lawn);
diffuseColor.rgb*=1.+lawn*(patches*.12+mowing*.045);
if(snow>0.) diffuseColor.rgb=snowGround(diffuseColor.rgb,turfed*.96,snowEdge,groundXZ);
totalEmissiveRadiance+=diffuseColor.rgb*lamplight(groundXZ);
`,
      )
    wetGround(shader, true)
  }
}
export function posts(furniture, scene) {
  const { rod, cube } = furniture,
    lamps = batch()
  for (const s of sites)
    for (let side of [-1, 1]) {
      if (s.rugby || !LOCAL_ROOM) {
        const [x, z] = local(s, side * 50, 0),
          y = ground(x, z)
        const k = s.rugby ? 0xfffbed : 0xffc72e
        for (let v of [-2.8, 2.8]) {
          const [a, b] = local(s, side * 50, v)
          rod(a, s.rugby ? y - 0.4 : y + 3, b, 0.095, s.rugby ? 11 : 7.5, k, 0.066)
          if (s.rugby) rod(a, y - 0.29, b, 0.27, 2.15, 0xffc526)
        }
        if (!s.rugby) {
          rod(x, y - 0.25, z, 0.143, 3.34, k)
          rod(x, y - 0.31, z, 0.35, 2.35, 0x152d57)
        }
        // Crossbar follows the direction of the goal line.
        const p = (v, a, b) => {
          let [X, Z] = local(s, side * 50 + a, v)
          return [X, y + 3 + b, Z]
        }
        for (let i = 0; i < 8; i++) {
          const point = (v, j) => p(v, 0.11 * Math.cos((j * Math.PI) / 4), 0.11 * Math.sin((j * Math.PI) / 4))
          furniture.quad(point(-2.93, i), point(2.93, i), point(2.93, i + 1), point(-2.93, i + 1), k)
        }
      }
      if (!s.rugby)
        for (let v of [-38, 38]) {
          const [a, b] = local(s, side * 34, v),
            h = ground(a, b) + 19
          rod(a, h - 19.4, b, 0.18, 19.4, 0x74797b, 0.11)
          cube(a, h, b, 0.36, 1.04, 3.4, 0x4a5154)
          for (let j = -2; j <= 2; j++)
            for (let l of [-0.25, 0.25])
              lamps.cube(a + Math.sign(v) * 0.22, h + l, b + j * 0.64, 0.18, 0.41, 0.53, 0xfff6cc)
        }
    }
  lamps.mesh(scene, null, { onBeforeCompile: lantern })
  const { x, z, angle } = sites.find((s) => !s.rugby)
  floodAt(false, x, z, 50, 32, { angle, edge: 18, light: 0.5 })
}

// Low aluminum stands on the Kingston Hall sideline, facing the rugby pitch.
export function nixonBleachers(scene) {
  const field = sites[0]
  const depth = -38.4
  for (const u of [-34, -11, 12, 35]) {
    const [x, z] = local(field, u, depth)
    const y = ground(x, z)
    const stand = batch()
    const { cube } = stand
    const aluminum = 0xc5cbd0
    const steel = 0x626e77
    for (let row = 0; row < 3; row++) {
      const front = 1 - row * 0.91
      const deck = 0.16 + row * 0.36
      cube(0, deck, front + 0.12, 15.4, 0.09, 0.6, 0x929ca2)
      cube(0, deck + 0.39, front - 0.23, 15.4, 0.1, 0.38, aluminum)
      for (const frame of [-7.1, -3.55, 0, 3.55, 7.1]) {
        const height = deck + 0.67
        cube(frame, height / 2 - 0.28, front - 0.23, 0.11, height, 0.14, steel)
        cube(frame, 0.14, front, 0.13, 0.12, 0.86, steel)
      }
    }
    for (const frame of [-7.45, -2.5, 2.5, 7.45]) cube(frame, 1.12, -1.42, 0.085, 2.74, 0.09, steel)
    for (const level of [1.89, 2.46]) cube(0, level, -1.42, 15.05, 0.08, 0.08, aluminum)
    const mesh = stand.mesh(scene)
    mesh.position.set(x, y, z)
    mesh.rotation.y = -field.angle
    addBlock(
      [
        [-7.7, -1.5],
        [7.7, -1.5],
        [7.7, 1.42],
        [-7.7, 1.42],
      ].map(([a, b]) => local(field, u + a, depth + b)),
    )
  }
}
