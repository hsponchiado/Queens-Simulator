import { MeshBasicMaterial } from 'three'
import { ground, marketLot, marketEntry } from './map.js'
import { batch, paint, white } from './mesh.js'

function fascia(c) {
  c.fillStyle = '#fffdf4'
  c.fillRect(0, 0, 2048, 208)
  c.fillStyle = '#13161d'
  c.textAlign = 'center'
  c.font = '156px Georgia,serif'
  c.fillText('New Merry Market', 1024, 154, 1580)
  for (const x of [0, 1840]) {
    c.save()
    c.translate(x, 0)
    c.fillStyle = '#c41228'
    c.fillRect(0, 0, 208, 208)
    c.fillStyle = 'white'
    c.font = 'italic 22px Georgia'
    c.fillText('Enjoy', 102, 58)
    c.font = 'bold italic 43px Georgia'
    c.fillText('Coca-Cola', 104, 114, 199)
    c.fill(new Path2D('M0 143 Q55 166 114 142 T208 130 L208 140 Q170 133 105 162 T0 163Z'))
    c.restore()
  }
}

// A warmly lit counter behind the angled glazing, with a neon oval in the right pane.
function shop(c) {
  const gradient = c.createLinearGradient(0, 0, 0, 768)
  ;['#70482c', '#ffdb75', '#ffe69b', '#744433'].forEach((v, i) => gradient.addColorStop(i / 3, v))
  c.fillStyle = gradient
  c.fillRect(0, 0, 1280, 768)
  for (const x of [50, 490, 930]) {
    c.fillStyle = '#fffde4'
    c.shadowColor = '#ffdf70'
    c.shadowBlur = 30
    c.fillRect(x, 55, 280, 19)
  }
  c.shadowBlur = 0
  for (const x of [0, 770]) {
    c.fillStyle = '#594033'
    c.fillRect(x, 300, 510, 370)
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 16; j++) {
        c.fillStyle = ['#e54223', '#368990', '#ffc32c', '#bbdb54', '#f9ddab'][(i * 7 + Math.floor(j / 3)) % 5]
        c.fillRect(x + 6 + j * 31, 323 + i * 88, 26, 56)
        c.fillStyle = '#fff9'
        c.fillRect(x + 7 + j * 31, 337 + i * 88, 24, 16)
      }
      c.fillStyle = '#e6bc87'
      c.fillRect(x, 380 + i * 88, 510, 8)
    }
  }
  c.fillStyle = '#926442'
  c.fillRect(274, 510, 550, 180)
  c.fillStyle = '#29252b'
  c.fillRect(260, 493, 580, 20)
  c.fillRect(548, 401, 120, 92)
  c.fillStyle = '#261b29'
  c.fillRect(1000, 183, 252, 143)
  c.beginPath()
  c.ellipse(1126, 254, 103, 54, -0.1, 0, 7)
  c.shadowBlur = 21
  c.shadowColor = '#ff1420'
  c.lineWidth = 10
  c.strokeStyle = '#ff3032'
  c.stroke()
  c.stroke()
  c.fillStyle = '#fffad5'
  c.font = 'italic bold 56px Arial'
  c.fillText('OPEN', 1044, 275, 165)
  c.shadowBlur = 0
  c.fillStyle = '#21233544'
  c.fillRect(0, 0, 1280, 768)
}

export function market(scene, { solid, brick, facade }) {
  const [, , , corner, west] = marketLot,
    north = marketLot[0],
    [left, right] = marketEntry
  const y = ground(...corner) + 0.065,
    ink = 0x222129,
    trim = 0xeee9df
  const edge = ([x, z], [a, b]) => {
    const w = Math.hypot(a - x, b - z)
    return { ...facade((x + a) / 2, y, (z + b) / 2, (a - x) / w, (b - z) / w), w }
  }
  const front = edge(west, corner),
    side = edge(corner, north),
    door = edge(left, right)
  const signs = batch(),
    window = batch(),
    poster = batch()
  function picture(f, mesh, u, v, w, h, d) {
    const a = u - w / 2,
      b = u + w / 2
    mesh.quad(f.pt(a, v, d), f.pt(b, v, d), f.pt(b, v + h, d), f.pt(a, v + h, d), white)
  }
  for (const f of [edge(west, left), edge(right, north), edge(north, [303.45, -413.56])]) {
    f.plane(solid, 0, -0.8, f.w, 0.28 + 0.8, 0, 0x827d76)
    f.plane(brick, 0, 0.28, f.w, 3.05, 0, 0xeae3ce, 3.1)
  }
  for (const [f, isSide] of [
    [front, false],
    [side, true],
  ]) {
    const { w, plane, block } = f
    plane(solid, 0, 3.28, w, 3.72, 0, 0xdfbd9e)
    if (!isSide) for (const u of [-4.05, -0.32, 3.35, 5.95]) block(u, 4.35, 0.25, 2.5, 0.075, 0.09, 0xd4b196)
    const width = isSide ? w : 12.1,
      u = (w - width) / 2 + (isSide ? -0.07 : 0.07)
    block(u, 3.16, width + 0.17, 1.2, 0.15, 0.19, ink)
    picture(f, signs, u, 3.21, width + 0.15, 1.1, 0.165)
    for (const i of isSide ? [0.18, 0.77] : [0.12, 0.36, 0.61, 0.86]) {
      const a = w * (i - 0.5)
      block(a, 4.47, 1.25, 2.11, 0.079, 0.1, trim)
      block(a, 4.56, 1.05, 1.91, 0.09, 0.04, 0x28384a)
      block(a, 5.58, 1.05, 0.89, 0.1, 0.03, 0x657986)
      block(a, 5.54, 1.12, 0.066, 0.12, 0.03, trim)
      block(a, 4.4, 1.45, 0.105, 0.18, 0.23, 0xc5c2bb)
    }
    block(0, 6.85, w + 0.52, 0.16, 0.29, 0.36, 0x505761)
  }
  edge(north, [303.45, -413.56]).plane(solid, 0, 3.25, 14.72, 3.75, 0, 0xdfbd9e)
  front.block(-6.48, 0.22, 1.15, 2.85, 0.07, 0.1, trim)
  for (const v of [0.39, 1.31, 2.15]) front.block(-6.48, v, 0.97, 0.72, 0.085, 0.02, 0xbabfc2)
  picture(side, poster, -side.w / 2 + 4.74, 0.35, 1.78, 2.79, 0.035)
  solid.face(
    [corner, left, right].map(([x, z]) => [x, y + 3.16, z]),
    0xb49b7c,
  )
  solid.face(
    [corner, right, left].map(([x, z]) => [x, y + 0.065, z]),
    0x988779,
  )
  solid.rod(318.61, y - 0.16, -402.47, 0.095, 3.36, 0x1276a1, 0.095, 12)
  solid.rod(317.95, y + 3.06, -403.07, 0.23, 0.1, 0xffe4a1)
  picture(door, window, 0, 0.05, door.w, 3.17, 0)
  for (const u of [-door.w / 2, -1.28, 0, 1.28, door.w / 2])
    door.block(u, 0, 0.096, u === 0 ? 2.52 : 3.21, 0.09, 0.14, ink)
  for (const v of [0.07, 1.02, 2.43, 3.13]) door.block(0, v, door.w, 0.09, 0.1, 0.13, ink)
  for (const u of [-0.14, 0.14]) door.block(u, 0.92, 0.043, 0.53, 0.17, 0.08, trim)
  // Hip roof with raised standing seams and two capped stacks.
  const ridge = [
    [309, 9.28, -408.43],
    [313, 9.28, -408.43],
  ].map(([x, h, z]) => [x, y + h, z])
  const corners = [
    [303.48, -403.07],
    [319.12, -401.91],
    [318.39, -414.36],
    [303.45, -413.56],
  ].map(([x, z]) => [x, y + 7, z])
  for (let i = 0; i < 4; i++) {
    const a = corners[i],
      b = corners[(i + 1) % 4],
      p = ridge[i === 0 || i === 3 ? 0 : 1],
      q = ridge[i === 0 || i === 1 ? 1 : 0]

    const point = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t + (k === 1 ? 0.015 : 0))
    const lip = (v) => [v[0] + (311 - v[0]) * 0.075, v[1] + 0.68, v[2] + (-408 - v[2]) * 0.075]
    const l = lip(a),
      r = lip(b)
    solid.quad(a, b, r, l, 0xb42733)
    solid.face(p === q ? [l, r, p] : [l, r, q, p], 0xb32d37)
    for (let t = 0.02; t < 1; t += 0.035) {
      solid.quad(point(a, b, t), point(a, b, t + 0.003), point(l, r, t + 0.003), point(l, r, t), 0x802532)
      solid.quad(point(l, r, t), point(l, r, t + 0.003), point(p, q, t + 0.003), point(p, q, t), 0x802532)
    }
  }
  for (const x of [309, 315]) {
    brick.cube(x, y + 8.45, -409, 0.81, 2.55, 0.76, 0xa34d36)
    solid.cube(x, y + 9.74, -409, 0.94, 0.16, 0.9, ink)
  }
  const fasciaMesh = signs.mesh(scene, paint(2048, fascia, 208))
  const shopMesh = window.mesh(scene, paint(1280, shop, 768))
  poster.mesh(
    scene,
    paint(
      384,
      (c) => {
        c.fillStyle = '#172322'
        c.fillRect(0, 0, 384, 600)
        for (const [i, k] of ['#267853', '#efa628', '#ad3239'].entries()) {
          c.fillStyle = k
          c.fillRect(128 * i, 92, 128, 416)
        }
        c.fillStyle = '#151b21'
        c.beginPath()
        c.arc(191, 245, 127, 0, 7)
        c.fill()
        c.fill(new Path2D('M34 508Q191 147 350 508Z'))
        c.fillStyle = '#eab87d'
        c.fill(
          new Path2D('M150 175Q238 158 246 232L268 275L242 279Q229 380 143 322L203 293L176 280L216 243Z'),
        )
        c.fillStyle = 'white'
        c.font = '900 75px Arial'
        c.textAlign = 'center'
        c.fillText('ONE LOVE', 192, 74, 363)
        c.fillText('BOB MARLEY', 192, 579, 362)
      },
      600,
    ),
  )
  // Baked sign and window artwork stay readable under the deep corner soffit.
  for (const mesh of [shopMesh, fasciaMesh]) {
    const previous = mesh.material
    mesh.material = new MeshBasicMaterial({ map: previous.map, side: previous.side })
    previous.dispose()
    mesh.castShadow = false
  }
  return (id) => {
    shopMesh.material.color.setScalar([0.87, 0.9, 1, 1.2][id])
    fasciaMesh.material.color.setScalar([0.83, 0.95, 0.66, 0.41][id])
  }
}
