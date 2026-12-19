import * as T from 'three'
import { terrain, randGen } from './map.js'
import { batch, paint, white } from './mesh.js'
import { world, cover, tindall } from './snowRules.js'

const navy = 0x153665,
  gold = 0xffbd32,
  red = 0xc52340
const colours = [navy, gold, red]

function groomedSnow(random) {
  return paint(
    2048,
    (c) => {
      c.fillStyle = '#e1f2ff'
      c.fillRect(0, 0, 2048, 1104)
      c.fillStyle = '#aacae444'
      for (let x = 0; x < 2048; x += 6) c.fillRect(x, 0, 2, 1104)
      for (let i = 0; i < 15000; i++) {
        c.fillStyle = i % 2 ? '#ffffff66' : '#86afda33'
        c.fillRect(random() * 2048, random() * 1104, 1 + random() * 4, 1 + random() * 10)
      }
      // Painted ice-blue centre mark, with a six-armed snowflake.
      c.translate(1024, 552)
      c.lineWidth = 6
      c.strokeStyle = '#87b7da'
      c.strokeRect(-996, -528, 1992, 1056)
      for (const side of [-1, 1]) {
        c.strokeStyle = side === 1 ? '#ca5269' : '#3a6fa7'
        c.setLineDash([25, 15])
        c.strokeRect(side * 996, -425, -side * 240, 850)
      }
      c.setLineDash([])
      c.rotate(Math.PI / 2)
      c.scale(1.7, 1.7)
      c.strokeStyle = '#87b7da'
      c.lineWidth = 5
      c.beginPath()
      c.arc(0, 0, 91, 0, Math.PI * 2)
      c.moveTo(-310, 0)
      c.lineTo(-91, 0)
      c.moveTo(91, 0)
      c.lineTo(310, 0)
      for (let i = 0; i < 6; i++) {
        c.rotate(Math.PI / 3)
        c.moveTo(0, 0)
        c.lineTo(70, 0)
        c.moveTo(57, -17)
        c.lineTo(40, 0)
        c.lineTo(57, 17)
      }
      c.stroke()
    },
    1104,
  )
}

export function snowArena(scene) {
  const random = randGen(1841),
    snow = batch(),
    props = batch(),
    signs = batch()
  const field = new T.Group(),
    { x: cx, z: cz } = tindall
  field.position.set(cx, 0, cz)
  field.rotation.y = -tindall.angle
  scene.add(field)
  const height = (u, v) => terrain(...world(u, v))
  function point(i, j) {
    const u = i - 51,
      v = j - 27.5
    return [u, height(u, v) + 0.055, v]
  }
  for (let j = 0; j < 55; j++) {
    for (let i = 0; i < 102; i++) {
      const u = i / 102,
        v = 1 - j / 55,
        r = (i + 1) / 102,
        b = 1 - (j + 1) / 55
      snow.face(
        [point(i, j), point(i, j + 1), point(i + 1, j + 1), point(i + 1, j)],
        white,
        [
          [u, v],
          [u, b],
          [r, b],
          [r, v],
        ],
        [0, 1, 3, 1, 2, 3],
      )
    }
  }
  snow.mesh(field, groomedSnow(random), {
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  }).castShadow = false

  for (const obstacle of cover) {
    if (obstacle.kind === 'snowman') snowman(props, obstacle, height)
    else fort(props, obstacle, height, random)
  }

  for (const z of [-27, 27]) {
    const y = height(0, z) + 5
    for (const side of [-1, 1]) {
      const x = side * 7.6,
        base = height(x, z)
      props.rod(x, base, z, 0.13, y - base + 0.24, navy)
      props.rod(x, y + 0.24, z, 0.16, 0.2, gold, 0.08)
      const front = z + side * 0.09
      const left = -side * 3.6,
        right = side * 3.6
      signs.quad(
        [left, y - 1.15, front],
        [right, y - 1.15, front],
        [right, y, front],
        [left, y, front],
        white,
      )
    }
    props.cube(0, y, z, 15.2, 0.1, 0.12, navy)
    props.cube(0, y + 0.08, z, 15.2, 0.07, 0.15, white)
    for (let i = 0; i < 21; i++) {
      const x = (i - 10) * 0.72
      const top = y - (Math.abs(i - 10) < 5 ? 1.15 : 0)
      props.face(
        [
          [x - 0.34, top, z],
          [x, top - 0.52, z],
          [x + 0.34, top, z],
        ],
        colours[i % 3],
      )
    }
  }
  props.mesh(field)
  const banner = paint(
    1024,
    (c) => {
      c.fillStyle = '#153665'
      c.fillRect(0, 0, 1024, 164)
      c.fillStyle = '#ffbd32'
      c.fillRect(0, 146, 1024, 8)
      c.fillStyle = '#c52340'
      c.fillRect(0, 154, 1024, 10)
      c.fillStyle = 'white'
      c.font = '900 100px sans-serif'
      c.textAlign = 'center'
      c.fillText('SNOWBALL FIGHT', 512, 109, 940)
    },
    164,
  )
  signs.mesh(field, banner, { side: T.FrontSide })

  const geometry = new T.BufferGeometry()
  const flake = paint(32, (c) => {
    const glow = c.createRadialGradient(16, 16, 0, 16, 16, 16)
    glow.addColorStop(0, '#fff')
    glow.addColorStop(0.5, '#ffffffde')
    glow.addColorStop(1, '#ffffff00')
    c.fillStyle = glow
    c.fillRect(0, 0, 32, 32)
  })
  const flakes = new T.Points(
    geometry,
    new T.PointsMaterial({ map: flake, size: 0.1, transparent: true, opacity: 0.85, depthWrite: false }),
  )
  const position = new T.BufferAttribute(new Float32Array(2900 * 3), 3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', position)
  const seeds = Array.from({ length: position.count }, () => {
    const x = (random() - 0.5) * 102,
      z = -27.5 + random() * 55
    return { x, z, y: height(x, z), phase: random() * 12, speed: 1.2 + random() * 1.3 }
  })
  flakes.visible = false
  field.add(flakes)
  return (dt, time, x, z) => {
    flakes.visible = Math.hypot(x - cx, z - cz) < 115
    if (!flakes.visible) return
    const a = Math.cos(tindall.angle),
      b = Math.sin(tindall.angle)
    const pu = (x - cx) * a + (z - cz) * b,
      pv = (z - cz) * a - (x - cx) * b
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i]
      const u = s.x + Math.sin(time + s.phase) * 0.65
      // Keep the near plane clear while aiming in first person.
      const close = (u - pu) ** 2 + (s.z - pv) ** 2 < 1.5
      position.setXYZ(i, u, close ? s.y - 1 : s.y + 12 - ((s.phase + time * s.speed) % 12), s.z)
    }
    position.needsUpdate = true
  }
}

function fort(b, { u, v, w, d, h, kind }, height, random) {
  const tower = kind === 'tower',
    top = height(u, v) + h,
    roof = top - (tower ? 0.48 : 0.1)
  const rows = Math.max(2, Math.round((roof - height(u, v)) / 0.43))
  const depth = (roof - height(u, v) + 0.22) / rows
  // A darker core shows through the narrow joints in the ice.
  b.cube(u, roof - (rows * depth) / 2, v, w - 0.08, rows * depth, d - 0.08, 0x7eaccb)
  const ice = [0xb3d7ed, 0xd5e9f6, 0xc0e0fa, 0xb8d5f0]
  for (let j = 0; j < rows; j++) {
    const y = roof - (j + 0.5) * depth
    const across = w >= d,
      span = Math.max(w, d),
      step = span / Math.ceil(span / 1.2)
    for (let a = j % 2 ? -step / 2 : 0; a < span - 0.01; a += step) {
      const lo = Math.max(a, 0),
        hi = Math.min(a + step, span),
        offset = (lo + hi - span) / 2
      const width = hi - lo - 0.025
      b.cube(
        u + (across ? offset : 0),
        y,
        v + (across ? 0 : offset),
        across ? width : w,
        depth - 0.025,
        across ? d : width,
        ice[Math.floor(random() * ice.length)],
      )
    }
  }
  b.cube(u, roof + 0.04, v, w + 0.08, 0.12, d + 0.08, white)
  if (!tower) return
  for (const i of [-1, 0, 1])
    for (const j of [-1, 0, 1]) {
      if (!i && !j) continue
      const x = u + i * w * 0.4,
        z = v + j * d * 0.4
      b.cube(x, top - 0.24, z, w * 0.2, 0.39, d * 0.2, 0xbcdef5)
      b.cube(x, top - 0.04, z, w * 0.2 + 0.04, 0.08, d * 0.2 + 0.04, white)
    }
  b.rod(u, roof, v, 0.056, 2.8, navy)
  b.rod(u, roof + 2.8, v, 0.09, 0.13, gold, 0.04)
  colours.forEach((colour, i) => {
    const y = roof + 2.67 - i * 0.32
    for (let n = 0; n < 4; n++) {
      const p = (k, dy) => [u + k * 0.48, y + dy - k * 0.045, v + Math.sin(k * 1.7) * 0.16]
      b.quad(p(n, 0), p(n + 1, 0), p(n + 1, -0.32), p(n, -0.32), colour)
    }
  })
}

function snowman(b, { u, v }, height) {
  const y = height(u, v)
  function ball(x, h, z, r, k = white) {
    for (let i = -4; i < 4; i++) {
      const a = (i * Math.PI) / 8,
        c = a + Math.PI / 8
      b.rod(
        u + x,
        y + h + r * Math.sin(a),
        v + z,
        r * Math.cos(a),
        r * (Math.sin(c) - Math.sin(a)),
        k,
        r * Math.cos(c),
        12,
      )
    }
  }
  ball(0, 0.47, 0, 0.56)
  ball(0, 1, 0, 0.43)
  ball(0, 1.53, 0, 0.34)
  for (const s of [-1, 1]) {
    ball(s * 0.116, 1.59, -0.316, 0.042, navy)
    b.cube(u + s * 0.52, y + 1, v, 0.35, 0.059, 0.06, 0x613e30)
    ball(s * 0.69, 1.04, 0, 0.105, red)
  }
  for (let i = -2; i <= 2; i++) ball(i * 0.05, 1.395 + i * i * 0.012, -0.308, 0.018, navy)
  for (let i = 0; i < 8; i++) {
    const nose = (n) => [
      u + 0.07 * Math.cos((n * Math.PI) / 4),
      y + 1.5 + 0.07 * Math.sin((n * Math.PI) / 4),
      v - 0.32,
    ]
    b.face([nose(i), nose(i + 1), [u - 0.05, y + 1.48, v - 0.62]], 0xff8125)
  }
  b.rod(u, y + 1.23, v, 0.385, 0.145, red)
  b.cube(u + 0.15, y + 1.11, v - 0.4, 0.13, 0.38, 0.08, red)
  b.cube(u + 0.15, y + 0.97, v - 0.4, 0.132, 0.044, 0.084, gold)
  for (const h of [0.93, 1.1]) ball(0, h, -0.42, 0.037, navy)
  b.rod(u, y + 1.73, v, 0.31, 0.19, navy, 0.19)
  b.rod(u, y + 1.72, v, 0.328, 0.07, gold)
  ball(0, 1.94, 0, 0.095, red)
}
