import * as T from 'three'
import { canvas, randGen } from './map.js'
import { frost } from './winter.js'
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
    if (k === undefined || Math.max(w, h, d) > 500)
      throw new RangeError('Invalid building dimensions at ' + [x, y, z])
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
      new T.MeshLambertMaterial({
        map: map || null,
        vertexColors: true,
        side: T.DoubleSide,
        onBeforeCompile: frost,
        ...options,
      }),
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
    c.fillStyle = '#827f78'
    c.fillRect(0, 0, 512, 512)
    for (let j = 0; j < 16; j++) {
      const h = 32,
        y = j * h,
        count = 6 + Math.floor(rnd() * 4)
      const widths = Array.from({ length: count }, () => 0.43 + rnd()),
        scale = 512 / widths.reduce((a, b) => a + b)
      let x = -rnd() * 68
      for (let len of widths) {
        const w = len * scale,
          v = Math.floor(193 + rnd() * 51)
        for (let u of [x, x + 512]) {
          c.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + ((rnd() * 9) | 0)) + ')'
          c.fillRect(u + 1, y + 1, w - 1, h - 1)
          c.fillStyle = '#fff6'
          c.fillRect(u + 1, y + 1, w - 1, 2)
          c.fillStyle = '#473c3633'
          c.fillRect(u + 1, y + h - 3, w - 1, 2)
          for (let j = 0; j < 21; j++) {
            c.fillStyle = rnd() < 0.5 ? '#130f120e' : '#fff2'
            c.fillRect(u + rnd() * (w - 9), y + rnd() * 25, 4 + rnd() * 7, 1 + rnd() * 5)
          }
        }
        x += w
      }
    }
    for (let i = 0; i < 30000; i++) {
      c.fillStyle = rnd() < 0.5 ? '#170c2619' : '#fff3'
      c.fillRect(rnd() * 512, rnd() * 512, 2, 2)
    }
  })
  t.wrapS = t.wrapT = T.RepeatWrapping
  return t
}
// Keep the supplied crest proportional on both tall street flags and short plaques.
export function crestBanners(image) {
  const groups = new Map()
  const mark = canvas(image.width, (c) => c.drawImage(image, 0, 0), image.height)
  const ctx = mark.getContext('2d')
  // Key out the white paper surrounding the shield on the original PNG.
  const pixels = ctx.getImageData(0, 0, mark.width, mark.height)
  const data = pixels.data
  for (let i = 0; i < data.length; i += 4) {
    const paper = Math.min(data[i], data[i + 1], data[i + 2])
    if (paper > 185) data[i + 3] = ((255 - paper) * 255) / 70
  }
  ctx.putImageData(pixels, 0, 0)

  function texture(height) {
    return paint(
      256,
      (c) => {
        c.fillStyle = '#162e56'
        c.fillRect(0, 0, 256, height)
        const band = Math.min(1, height / 640)
        c.save()
        c.scale(1, band)
        for (const y of [0, height / band - 162])
          for (const [j, k] of ['#c62338', '#ffbc30', '#b21b33'].entries()) {
            c.fillStyle = k
            c.beginPath()
            c.moveTo(0, y + 52 * j)
            c.lineTo(256, y + j * 52 - 103)
            c.lineTo(256, y + 52 * j - 50)
            c.lineTo(0, y + 52 * j + 53)
            c.fill()
          }
        c.fillStyle = '#ffbd33'
        c.fillRect(0, height / band - 12, 256, 12)
        c.restore()
        // Centre the shield between the two slanted bands.
        const h = Math.min(height * (height < 400 ? 0.56 : 0.46), 320)
        const w = (h * mark.width) / mark.height
        c.drawImage(mark, (256 - w) / 2, (height - h) / 2 - 52 * band, w, h)
      },
      height,
    )
  }
  function quad(a, b, c, d, color) {
    const width = Math.hypot(b[0] - a[0], b[2] - a[2])
    const height = Math.round((256 * (d[1] - a[1])) / width)
    if (!groups.has(height)) groups.set(height, { geometry: batch(), map: texture(height) })
    groups.get(height).geometry.quad(a, b, c, d, color)
  }
  function flush(scene) {
    for (const { geometry, map } of groups.values()) {
      const mesh = geometry.mesh(scene, map)
      if (mesh) mesh.castShadow = false
    }
  }
  return { quad, flush }
}
