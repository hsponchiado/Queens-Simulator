// The atlas is procedurally drawn once. One vertex-coloured batch can mix all pane styles.
import { RepeatWrapping } from 'three'
import { batch, paint, white } from './mesh.js'
import { randGen } from './map.js'
import { atlasGlass, glassy } from './shine.js'
import { furnish, lit, rooms } from './night.js'
export const cream = 0xeee5d3,
  grey = 0xd6d3cd,
  trim = 0xece3d1,
  sill = 0xaea99f,
  dark = 0x293644,
  bronze = 0x47535a,
  tile = 0x394456,
  red = 0xcf6849
const bays = {
  sky: [2, 3, '#385760'],
  sky2: [2, 3, '#334849'],
  fire: [2, 3, '#243b45'],
  pine: [2, 3, '#1f383c'],
  sash: [2, 3, '#ebe9dd'],
  dorm: [2, 2, '#f2f1e9'],
  casement: [3, 4, '#c1b8a2'],
  lancet: [3, 5, '#dacbaf', 'point'],
  tall: [2, 5, '#c1b8a2', 'round'],
  round: [2, 3, '#e4decb', 'round'],
  narrow: [1, 3, '#b2a990', 'round'],
  louver: [1, 13, '#514f4c', 'round'],
  blinds: [2, 2, '#dedbd2'],
  ribbon: [4, 1, '#b0bbc0'],
  glass: [2, 3, '#2b424b'],
  aqua: [1, 2, '#99b2b4'],
  black: [2, 1, '#252e33'],
  portal: [2, 2, '#192e38'],
  fan: [2, 2, '#efeadc', 'round'],
  wood: [2, 3, '#8b542b', 'round'],
  loft: [3, 4, '#393334', 'round'],
  lead: [4, 6, '#e4d9c0', 'point'],
  white: [2, 5, '#f2eee6', 'round'],
  gothic: [2, 4, '#ccbfa5', 'point'],
  vent: [1, 20, '#777f82'],
  gymnasium: [3, 4, '#352f2b', 'segment'],
  jade: [2, 3, '#c6d8d3'],
  opal: [2, 3, '#8b8e84'],
  vic: [2, 2, '#faf8ef'],
  vicShade: [2, 2, '#e9e9e2'],
  concreteBand: [3, 1, '#bdbaa9'],
  atrium: [1, 1, '#56707a'],
  kinPane: [1, 1, '#b5c1c2'],
  shade: [1, 1, '#799a9e'],
  readingRoom: [5, 1, '#d8cbb2', 'point'],
  ellisSash: [1, 4, '#a9aea6'],
}
// Five tall lights, each splitting into two narrower lights under the arch.
// Keeping the leaded glass in the window atlas also gives it the night lighting.
function readingRoomGlass(c, w, h) {
  const glass = c.createLinearGradient(0, 0, 0, h)
  glass.addColorStop(0, '#172338')
  glass.addColorStop(0.52, '#334966')
  glass.addColorStop(1, '#1c2d48')
  c.fillStyle = glass
  c.fillRect(0, 0, w, h)
  const bay = w / 5
  for (let i = 0; i < 5; i++) {
    const x = (i + 0.5) * bay
    const tip = i === 0 || i === 4 ? 149 : 113
    // Lead strips and small coloured diamonds interrupt the rectangular panes.
    c.fillStyle = '#768398'
    for (let j = -1; j <= 1; j++) c.fillRect(x + (j * bay) / 4 - 0.7, 0, 1.4, h)
    for (let y = 8; y < h; y += 17) c.fillRect(x - bay / 2, y, bay, 1.35)
    for (const y of [tip + 52, tip + 154]) {
      c.save()
      c.translate(x, y)
      c.rotate(Math.PI / 4)
      c.fillStyle = '#7d8b91'
      c.fillRect(-8, -8, 16, 16)
      c.fillStyle = i % 2 ? '#284e59' : '#42375a'
      c.fillRect(-6, -6, 12, 12)
      c.restore()
    }
    c.strokeStyle = '#d9ceb5'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, tip)
    for (const side of [-1, 1]) {
      c.moveTo(x, tip)
      c.quadraticCurveTo(x + side * 6, tip + 13, x + side * 15, tip + 13)
      c.quadraticCurveTo(x + side * 14, tip + 23, x + (side * bay) / 2, tip + 26)
      const top = [81, 34, 14, 34, 81][i]
      const mid = x + (side * bay) / 4
      c.moveTo(x, top + 24)
      c.quadraticCurveTo(x, top + 9, mid, top)
      c.quadraticCurveTo(x + (side * bay) / 2, top + 9, x + (side * bay) / 2, top + 24)
    }
    c.stroke()
  }
  for (let i = 1; i < 5; i++) {
    c.fillStyle = '#dbcdb2'
    c.fillRect(i * bay - 3.6, 0, 7.2, h)
  }
}

function atlas() {
  const uv = {}
  const map = paint(2048, (c) => {
    Object.entries(bays).forEach(([name, [nx, ny, k, shape]], i) => {
      const X = 256 * (i % 8) + 4,
        Y = 384 * Math.floor(i / 8) + 4,
        w = 248,
        h = 376
      uv[name] = [
        [X / 2048, 1 - (Y + h) / 2048],
        [(X + w) / 2048, 1 - (Y + h) / 2048],
        [(X + w) / 2048, 1 - Y / 2048],
        [X / 2048, 1 - Y / 2048],
      ]
      c.save()
      c.translate(X, Y)
      const modern = [
        'atrium',
        'kinPane',
        'shade',
        'jade',
        'opal',
        'vic',
        'vicShade',
        'concreteBand',
        'sky',
        'sky2',
        'fire',
        'pine',
        'glass',
        'aqua',
        'portal',
        'ribbon',
        'black',
        'vent',
      ].includes(name)
      function outline(m) {
        c.beginPath()
        c.moveTo(m, h - m)
        if (shape === 'point') {
          c.quadraticCurveTo(m, h * 0.65, m, 139)
          c.quadraticCurveTo(m, 60 + m, w / 2, m)
          c.quadraticCurveTo(w - m, 60 + m, w - m, 139)
        } else if (shape === 'segment') {
          c.lineTo(m, 42 + m)
          c.quadraticCurveTo(w / 2, -32 + m, w - m, 42 + m)
        } else if (shape) c.arc(w / 2, w / 2, w / 2 - m, Math.PI, Math.PI * 2)
        else {
          c.lineTo(m, m)
          c.lineTo(w - m, m)
        }
        c.lineTo(w - m, h - m)
        c.closePath()
      }
      if (name === 'readingRoom') {
        outline(0)
        c.clip()
        readingRoomGlass(c, w, h)
        c.restore()
        return
      }
      if (!modern) {
        for (let [m, color] of [
          [0, '#6b655d'],
          [3, '#e4dcca'],
          [13, '#a69b87'],
          [19, '#564f47'],
          [25, k],
        ]) {
          outline(m)
          c.fillStyle = color
          c.fill()
        }
        if (shape === 'round')
          for (let j = 0; j < 15; j++) {
            c.beginPath()
            c.arc(124, 124, 114, Math.PI + (j * Math.PI) / 15, Math.PI + ((j + 0.94) * Math.PI) / 15)
            c.strokeStyle = j % 2 ? '#d1c8b7' : '#efe9dc'
            c.lineWidth = 17
            c.stroke()
          }
      } else {
        c.fillStyle = k
        c.fillRect(0, 0, w, h)
      }
      const m = modern ? 5 : 30
      outline(m)
      c.clip()
      const g = c.createLinearGradient(0, 0, 0, h)
      const colors =
        name === 'vent' || name === 'louver'
          ? ['#211d1b', '#38332d', '#27221f', '#171817']
          : name === 'black'
            ? ['#161e23', '#384552', '#1e262b', '#152026']
            : modern
              ? ['#477684', '#80a6b5', '#426273', '#1c3845']
              : ['#162332', '#526277', '#304154', '#1e2633']
      colors.forEach((col, j) => g.addColorStop([0, 0.38, 0.72, 1][j], col))
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      if (modern || name === 'blinds') {
        if (
          ['jade', 'opal', 'vic', 'vicShade', 'concreteBand', 'fire', 'sky'].includes(name) ||
          name === 'sky2' ||
          name === 'pine' ||
          name === 'glass'
        ) {
          const tones = {
            jade: ['#387676', '#629993', '#113738'],
            opal: ['#a0987a', '#e0d7aa', '#849797'],
            vic: ['#344954', '#658092', '#303e4c'],
            vicShade: ['#878882', '#c0beb3', '#404f58'],
            concreteBand: ['#131619', '#454645', '#23292e'],
            fire: ['#415159', '#987f64', '#4f5250'],
            sky: ['#5c8f9d', '#94bac2', '#638890'],
            sky2: ['#467d86', '#699aab', '#4c7680'],
            pine: ['#334e56', '#415f67', '#213b44'],
            glass: ['#3d5e6b', '#537786', '#364e58'],
          }
          const grad = c.createLinearGradient(0, 0, 0, h)
          tones[name].forEach((v, k) => grad.addColorStop(k / 2, v))
          c.fillStyle = grad
          c.fillRect(0, 0, w, h)
          c.fillStyle = '#14262b33'
          c.fillRect(0, h - 35, w, 35)
          c.fillRect(0, 0, w, 23)
          if (name === 'fire' || name === 'glass') {
            c.fillStyle = name === 'fire' ? '#ffdf99' : '#ffebc691'
            c.fillRect(6, 61, 79, 5)
            c.fillRect(177, 61, 69, 5)
            c.fillStyle = '#1c262640'
            c.fillRect(0, 265, 248, 89)
            c.fillRect(53, 38, 16, 282)
          }
        }
        c.fillStyle = '#13232d25'
        if (name === 'blinds')
          for (let l = 0; l < 12; l++) c.fillRect(0, 172 + Math.sin(l) * 32 + (l % 4) * 27, 8 + l * 21, 170)
        c.fillStyle = '#ebffff0e'
        c.fillRect(0, 0, 118, h)
      }
      if (name === 'shade') {
        const blind = c.createLinearGradient(0, 0, 0, h)
        blind.addColorStop(0, '#91a9aa')
        blind.addColorStop(0.14, '#e1efe3')
        blind.addColorStop(0.85, '#d4ece6')
        blind.addColorStop(1, '#acc7c7')
        c.fillStyle = blind
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#586a772a'
        for (let v = 0; v < h; v += 11) c.fillRect(0, v, w, 1)
        c.fillRect(0, 0, 11, h)
        c.fillRect(w - 17, 0, 17, h)
      }
      if (name === 'atrium' || name === 'kinPane') {
        const atrium = name === 'atrium'
        const sky = c.createLinearGradient(0, 0, w * 0.22, h)
        const tones = atrium
          ? ['#75a5b2', '#bad7d8', '#e3f3e8', '#98bac5', '#477185']
          : ['#577695', '#88b3c5', '#7199ac', '#405679', '#2f475e']
        tones.forEach((t, j) => sky.addColorStop(j / 4, t))
        c.fillStyle = sky
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#f5fff32e'
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(133, 0)
        c.lineTo(55, h)
        c.lineTo(0, h)
        c.fill()
        if (atrium) {
          c.fillStyle = '#344c5c44'
          c.fillRect(0, 35, w, 19)
          c.fillRect(188, 0, 14, h)
          c.fillStyle = '#faffde'
          c.fillRect(22, 64, 134, 5)
          c.fillStyle = '#32475255'
          c.fillRect(0, 322, w, 54)
          c.fillRect(12, 305, 54, 31)
          c.fillRect(81, 289, 116, 40)
        }
      }
      if (name === 'jade') {
        c.fillStyle = '#13353a40'
        c.fillRect(0, 0, w, 30)
        c.fillRect(0, 0, 13, h)
        c.fillStyle = '#17333261'
        c.beginPath()
        c.moveTo(0, 290)
        for (let j = 0; j < 84; j++)
          c.lineTo(j * 3, 240 + Math.sin(j * 4.4) * 14 + Math.sin(j * 0.31) * 13 + Math.cos(j * 0.12) * 38)
        c.lineTo(w, h)
        c.lineTo(0, h)
        c.fill()
        c.fillStyle = '#fff3cba0'
        c.fillRect(29, 55, 54, 3)
        c.fillRect(161, 55, 41, 3)
        c.fillStyle = '#dbffff24'
        c.fillRect(0, 89, w, 14)
        c.fillRect(173, 0, 6, h)
      }
      if (name === 'gymnasium') {
        const gold = c.createLinearGradient(0, 0, 0, h)
        ;['#29333b', '#746957', '#ffd68c', '#4b4239', '#344750'].forEach((col, i) =>
          gold.addColorStop(i / 4, col),
        )
        c.fillStyle = gold
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#fff1bf'
        c.fillRect(36, 134, 98, 6)
        c.fillRect(165, 134, 51, 6)
      }
      if (name.startsWith('vic')) {
        c.fillStyle = '#e8dfccad'
        c.fillRect(0, 0, w, name === 'vic' ? 39 : 168)
        c.fillStyle = '#23333c60'
        c.fillRect(0, 0, 19, h)
        c.fillRect(130, 0, 9, h)
      }
      const dx = (w - 2 * m) / nx,
        dy = (h - 2 * m) / ny
      c.fillStyle = k
      for (let a = 1; a < nx; a++) c.fillRect(m + a * dx - 3, 0, 6, h)
      for (let a = 1; a < ny; a++) c.fillRect(0, m + a * dy - 3, w, 6)
      if (shape === 'point') {
        c.lineWidth = 5
        c.strokeStyle = k
        for (let a = 0; a < nx; a++) {
          c.beginPath()
          c.arc(m + dx * (a + 0.5), 137, dx / 2, Math.PI, 2 * Math.PI)
          c.stroke()
        }
        c.beginPath()
        c.arc(124, 63, 22, 0, Math.PI * 2)
        c.stroke()
      }
      if (['portal', 'fan', 'wood'].includes(name)) {
        for (let x of [m, 124]) {
          c.fillStyle = k
          c.fillRect(x, 119, 124 - m, h - 119)
          c.fillStyle = name === 'wood' ? '#a76938' : '#29465a'
          c.fillRect(x + 8, 128, 108 - m, 224)
          if (name === 'wood')
            for (let a of [0, 1])
              for (let b of [0, 1]) {
                c.fillStyle = b ? '#784025' : '#34404a'
                c.fillRect(x + 13 + a * 39, 136 + b * 97, 29, 81 + b * 22)
              }
          c.fillStyle = '#f8d38c'
          c.fillRect(x === m ? 111 : 132, 224, 5, 45)
        }
      }
      c.restore()
    })
  })
  return { map, uv }
}
export function facades(scene, solid, wall) {
  const { map, uv } = atlas(),
    windows = batch(),
    brick = batch(),
    panels = batch(),
    rng = randGen(131)
  const surf = paint(512, (c) => {
    c.fillStyle = '#cabdb6'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 32; i++)
      for (let j = -1; j < 10; j++) {
        const x = (j + (i % 2) * 0.5) * 51.2,
          v = 191 + Math.floor(rng() * 60)
        c.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'
        c.fillRect(x, i * 16, 50, 14.7)
        c.fillStyle = '#5b24201e'
        c.fillRect(x, i * 16 + 12, 49, 2)
      }
  })
  const metal = paint(512, (c) => {
    c.fillStyle = '#c9c8c6'
    c.fillRect(0, 0, 512, 512)
    c.fillStyle = '#f8f8f8'
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.fillRect(171 * i + 2, 128 * j + 2, 168, 125)
  })
  for (const t of [surf, metal]) t.wrapS = t.wrapT = RepeatWrapping
  function flush() {
    brick.mesh(scene, surf)
    panels.mesh(scene, metal)
    const m = windows.mesh(scene, map, { alphaTest: 0.46 })
    if (m) {
      furnish(m, false).castShadow = false
      m.material.onBeforeCompile = (shader) => {
        lit(shader)
        rooms(shader, atlasGlass + '*(.6+diffuseColor.g*1.6)')
        glassy(shader, atlasGlass)
      }
    }
  }
  // u runs to the right as seen from the street. Positive depth projects outwards.
  function facade(x, y, z, dx = 1, dz = 0) {
    const pt = (u, v, d = 0) => [x + dx * u - dz * d, y + v, z + dz * u + dx * d]
    function plane(b, u, v, w, h, d, k, scale = 4) {
      const a = u - w / 2,
        e = u + w / 2
      b.quad(pt(a, v, d), pt(e, v, d), pt(e, v + h, d), pt(a, v + h, d), k, w / scale, h / scale)
    }
    function block(u, v, w, h, d, th, k, b = solid) {
      const a = u - w / 2,
        e = u + w / 2,
        t = v + h,
        r = d - th
      plane(b, u, v, w, h, d, k)
      b.quad(pt(e, v, r), pt(a, v, r), pt(a, t, r), pt(e, t, r), k, w / 4, h / 4)
      for (let s of [a, e]) b.quad(pt(s, v, d), pt(s, v, r), pt(s, t, r), pt(s, t, d), k, th / 4, h / 4)
      for (let l of [v, t]) b.quad(pt(a, l, d), pt(e, l, d), pt(e, l, r), pt(a, l, r), k, w / 4, th / 4)
    }
    function window(name, u, v, w, h, d = 0.08, k = white) {
      const a = u - w / 2,
        e = u + w / 2
      windows.face([pt(a, v, d), pt(e, v, d), pt(e, v + h, d), pt(a, v + h, d)], k, uv[name])
    }
    function beam(a, l, b, t, d, r, k) {
      let len = Math.hypot(b - a, t - l) || 1,
        s = (r * (t - l)) / len,
        q = (r * (a - b)) / len
      solid.quad(pt(a - s, l - q, d), pt(b - s, t - q, d), pt(b + s, t + q, d), pt(a + s, l + q, d), k)
    }
    function gable(u, v, w, h, d, depth, k, b = wall, roof = tile) {
      const l = u - w / 2,
        r = u + w / 2,
        t = v + h
      for (let D of [d, d - depth])
        b.face([pt(l, v - 0.04, D), pt(r, v - 0.04, D), pt(u, t, D)], k, [
          [0, 0],
          [w / 4, 0],
          [w / 8, h / 4],
        ])
      for (let side of [l, r]) {
        solid.quad(
          pt(side, v, d + 0.05),
          pt(side, v, d - depth),
          pt(u, t, d - depth),
          pt(u, t, d + 0.05),
          roof,
        )
        beam(side, v, u, t, d + 0.085, 0.125, trim)
        block(side, v - 0.23, 0.52, 0.35, d + 0.13, 0.53, sill)
      }
    }
    function stairs(u, v, w, h, d, n = 8) {
      for (let i = 0; i < n; i++)
        block(u, v - 0.6, w, 0.6 + (h * (i + 1)) / n, d + (n - i) * 0.32, 0.34, i % 2 ? 0xc9c5bc : 0xd9d5ca)
      for (let s of [-1, 1])
        for (let i = 0; i < n; i++)
          block(
            u + s * (w / 2 + 0.16),
            v - 0.6,
            0.37,
            0.99 + (h * (i + 1)) / n,
            d + (n - i) * 0.32,
            0.34,
            sill,
          )
    }
    function arcade(u, v, r, d, th, k) {
      for (let i = 0; i < 24; i++) {
        const p = (j, R, D) =>
          pt(u + R * Math.cos((j * Math.PI) / 24), v + R * Math.sin((j * Math.PI) / 24), D)
        solid.quad(p(i, r, d), p(i + 1, r, d), p(i + 1, r + th, d), p(i, r + th, d), i % 2 ? k : 0xcfc7b8)
        solid.quad(p(i, r, d), p(i + 1, r, d), p(i + 1, r, d - 0.48), p(i, r, d - 0.48), sill)
      }
    }
    function curtain(
      u,
      v,
      w,
      h,
      d = 0,
      n = Math.ceil(w / 3.3),
      levels = Math.max(1, Math.round(h / 4)),
      k = bronze,
    ) {
      for (let j = 0; j < n; j++) {
        const a = u - w / 2 + (j * w) / n
        for (let i = 0; i < levels; i++)
          window(
            !i
              ? j % 5 === 1
                ? 'fire'
                : 'pine'
              : i === levels - 1
                ? j % 4 === 1
                  ? 'sky2'
                  : 'sky'
                : j % 5 === 3
                  ? 'fire'
                  : j % 2
                    ? 'glass'
                    : 'sky2',
            a + w / (n * 2),
            v + (i * h) / levels,
            w / n + 0.008,
            h / levels + 0.008,
            d + 0.045,
            (i + j) % 3 ? 0xf3ffff : 0xe4ebf2,
          )
      }
      for (let j = 0; j <= n; j++) block(u - w / 2 + (j * w) / n, v, 0.12, h, d + 0.15, 0.18, k)
      for (let i = 0; i <= levels; i++) block(u, v + (h * i) / levels - 0.07, w, 0.14, d + 0.17, 0.2, k)
    }
    return { pt, block, plane, window, beam, gable, stairs, arcade, curtain }
  }
  return { facade, flush, brick, panels }
}
