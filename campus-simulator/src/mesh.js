import * as T from 'three'
import { canvas, randGen } from './map.js'
export const tex = (c) => {
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  return t
}
export const paint = (size, fn, h) => tex(canvas(size, fn, h))
export const white = 0xffffff
export function batch() {
  let pos = [],
    col = [],
    uv = [],
    idx = []
  const color = new T.Color()
  function face(points, colorHex, coords, indices) {
    color.set(colorHex)
    let n = pos.length / 3
    for (let i = 0; i < points.length; i++) {
      pos.push(...points[i])
      col.push(color.r, color.g, color.b)
      uv.push(...(coords?.[i] || [0, 0]))
    }
    if (indices) {
      for (let v of indices) idx.push(n + v)
    } else for (let i = 2; i < points.length; i++) idx.push(n, n + i - 1, n + i)
  }
  function quad(a, b, c, d, k, w = 1, h = 1) {
    face([a, b, c, d], k, [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ])
  }
  function cube(x, y, z, w, h, d, k) {
    const X = x + w / 2,
      Y = y + h / 2,
      Z = z + d / 2
    x -= w / 2
    y -= h / 2
    z -= d / 2
    quad([x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z], k, w / 4, h / 4)
    quad([X, y, z], [x, y, z], [x, Y, z], [X, Y, z], k, w / 4, h / 4)
    quad([x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z], k, d / 4, h / 4)
    quad([X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z], k, d / 4, h / 4)
    quad([x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z], k, w / 4, d / 4)
    quad([x, y, z], [X, y, z], [X, y, Z], [x, y, Z], k, w / 4, d / 4)
  }
  function rod(x, y, z, r, h, k, r2 = r, count = 8) {
    const vert = (i, r, l) => [
      x + Math.cos((i * 2 * Math.PI) / count) * r,
      y + l,
      z + Math.sin((i * 2 * Math.PI) / count) * r,
    ]
    let top = []
    for (let i = 0; i < count; i++) {
      quad(
        vert(i + 1, r, 0),
        vert(i, r, 0),
        vert(i, r2, h),
        vert(i + 1, r2, h),
        k,
        (2 * Math.PI * r) / count / 4,
        h / 4,
      )
      top.unshift(vert(i, r2, h))
    }
    face(top, k)
  }
  function mesh(scene, map, options = {}) {
    if (!pos.length) return
    const geo = new T.BufferGeometry()
    for (let [key, a, n] of [
      ['position', pos, 3],
      ['color', col, 3],
      ['uv', uv, 2],
    ])
      geo.setAttribute(key, new T.Float32BufferAttribute(a, n))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    const m = new T.Mesh(
      geo,
      new T.MeshLambertMaterial({ map: map || null, vertexColors: true, side: T.DoubleSide, ...options }),
    )
    m.castShadow = true
    m.receiveShadow = true
    scene.add(m)
    pos = []
    col = []
    uv = []
    idx = []
    return m
  }
  return { face, quad, cube, rod, mesh }
}
const rnd = randGen(119)
export function masonry() {
  const t = paint(512, (c) => {
    c.fillStyle = '#b6b2b0'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 12; j++) {
      let h = 512 / 12
      for (let i = 0; i < 6; i++) {
        let w = 512 / 6,
          x = (i + (j % 2) * 0.5) * w,
          y = j * h,
          v = 193 + Math.floor(rnd() * 55)
        for (let u of [x, x - 512]) {
          c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
          c.fillRect(u + 1, y + 1, w - 2, h - 2)
          c.fillStyle = '#ffffff50'
          c.fillRect(u + 1, y + 1, w - 2, 2)
          c.fillStyle = '#67657736'
          c.fillRect(u + 1, y + h - 3, w - 2, 2)
        }
      }
    }
    for (let i = 0; i < 21000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#1714230d' : '#fff2'
      c.fillRect(rnd() * 512, rnd() * 512, 3, 2)
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
export function arch(kind) {
  return paint(
    192,
    (c) => {
      const door = kind === 'door',
        arch = kind !== 'square'
      function outline(m) {
        c.beginPath()
        c.moveTo(m, 380)
        if (arch) c.arc(96, 98, 96 - m, Math.PI, Math.PI * 2)
        else {
          c.lineTo(m, m)
          c.lineTo(192 - m, m)
        }
        c.lineTo(192 - m, 380)
        c.closePath()
      }
      for (let [m, color] of [
        [1, '#92897a'],
        [4, '#eee4ce'],
        [15, '#aaa399'],
        [22, '#433c40'],
        [29, '#273440'],
      ]) {
        outline(m)
        c.fillStyle = color
        c.fill()
      }
      if (arch)
        for (let i = 0; i < 13; i++) {
          c.beginPath()
          c.arc(96, 98, 86, Math.PI + (i * Math.PI) / 13, Math.PI + ((i + 0.95) * Math.PI) / 13)
          c.strokeStyle = i % 2 ? '#dfd4c2' : '#f9edd9'
          c.lineWidth = 15
          c.stroke()
        }
      c.save()
      outline(32)
      c.clip()
      let g = c.createLinearGradient(0, 20, 0, 370)
      g.addColorStop(0, '#182234')
      g.addColorStop(0.32, '#577084')
      g.addColorStop(0.65, '#344559')
      g.addColorStop(1, '#192334')
      c.fillStyle = g
      c.fillRect(0, 0, 192, 384)
      c.fillStyle = '#eedcb6'
      c.fillRect(93, 0, 6, 384)
      for (let i = 95; i < 380; i += 68) c.fillRect(0, i, 192, 5)
      if (door)
        for (let x of [29, 97]) {
          c.fillStyle = '#74321d'
          c.fillRect(x, 115, 66, 270)
          for (let y of [130, 251]) {
            c.fillStyle = '#ac5c31'
            c.fillRect(x + 7, y, 51, 112)
            c.fillStyle = '#8f4024'
            c.fillRect(x + 10, y + 3, 45, 106)
          }
          c.fillStyle = '#ffcf52'
          c.fillRect(x === 29 ? x + 54 : x + 6, 221, 6, 25)
        }
      c.restore()
    },
    384,
  )
}
export function crestBanner() {
  return paint(
    256,
    (c) => {
      c.fillStyle = '#162e56'
      c.fillRect(0, 0, 256, 640)
      for (let y of [0, 478])
        for (let [j, k] of ['#c62338', '#ffbc30', '#b21b33'].entries()) {
          c.fillStyle = k
          c.beginPath()
          c.moveTo(0, y + 52 * j)
          c.lineTo(256, y + j * 52 - 103)
          c.lineTo(256, y + 52 * j - 50)
          c.lineTo(0, y + 52 * j + 53)
          c.fill()
        }
      c.fillStyle = '#ffca51'
      c.textAlign = 'center'
      c.font = 'bold 185px Georgia'
      c.fillText('Q', 128, 326)
      c.font = 'bold 42px Georgia'
      c.fillStyle = '#fff2d9'
      c.fillText('Queen’s', 128, 402)
      c.fillStyle = '#ffbd33'
      c.fillRect(0, 628, 256, 12)
    },
    640,
  )
}
