import * as T from 'three'
import { gaels } from './fields.js'
import { paint } from './mesh.js'
import { lit, screenGlow } from './night.js'
import { bowl, westGround } from './westPlan.js'

export function videoBoard(scene, x, y, z) {
  const screen = (width, height, h, up, draw) => {
    const map = paint(1024, draw, h)
    const display = new T.Mesh(
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ map, transparent: up > 0, side: T.DoubleSide, onBeforeCompile: screenGlow }),
    )
    display.position.set(x, y + up, z)
    display.rotation.y = Math.PI
    scene.add(display)
  }
  screen(15, 10.8, 736, 0, (c) => {
    c.fillStyle = '#141d2b'
    c.fillRect(0, 0, 1024, 736)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    // The big picture, between two sponsor columns.
    const sky = c.createLinearGradient(0, 14, 0, 450)
    sky.addColorStop(0, '#17305c')
    sky.addColorStop(1, '#2d5aa0')
    c.fillStyle = sky
    c.fillRect(150, 14, 724, 436)
    for (const [k, a] of [
      ['#c62841', 150],
      ['#ffbc19', 200],
    ]) {
      c.fillStyle = k
      c.beginPath()
      c.moveTo(a, 450)
      c.lineTo(a + 170, 14)
      c.lineTo(a + 205, 14)
      c.lineTo(a + 35, 450)
      c.fill()
    }
    gaels(c, 512, 178, 130)
    c.fillStyle = '#ffd066'
    c.font = '900 104px Arial'
    c.fillText('GAELS WIN', 540, 372, 600)
    c.fillStyle = '#ffd066'
    c.font = 'bold 44px Arial'
    for (const [u, text] of [
      [75, 'GO GAELS'],
      [949, 'CHA GHEILL'],
    ]) {
      c.save()
      c.translate(u, 232)
      c.rotate(-Math.PI / 2)
      c.fillText(text, 0, 0, 400)
      c.restore()
    }
    c.strokeStyle = '#f2b234'
    c.lineWidth = 5
    c.strokeRect(6, 462, 1012, 150)
    c.strokeRect(6, 612, 1012, 118)
    for (const [text, u, v, size, k] of [
      ['QUEEN’S', 190, 495, 46, '#f2b234'],
      ['WESTERN', 834, 495, 46, '#f2b234'],
      ['45', 190, 566, 82, '#ff4b33'],
      ['7', 834, 566, 82, '#ff4b33'],
      ['0:00', 512, 540, 100, '#ff4b33'],
      ['DOWN', 130, 638, 32, '#f2b234'],
      ['TO GO', 330, 638, 32, '#f2b234'],
      ['BALL ON', 690, 638, 32, '#f2b234'],
      ['QTR', 890, 638, 32, '#f2b234'],
      ['FINAL', 512, 672, 58, '#f2b234'],
      ['1', 130, 692, 62, '#ff4b33'],
      ['10', 330, 692, 62, '#ff4b33'],
      ['35', 690, 692, 62, '#ff4b33'],
      ['4', 890, 692, 62, '#ff4b33'],
    ]) {
      c.fillStyle = k
      c.font = 'bold ' + size + 'px Arial'
      c.fillText(text, u, v)
    }
  })
  // Lettering standing on the truss.
  screen(11, 1.7, 158, 7.1, (c) => {
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = '900 112px Arial'
    c.lineWidth = 12
    c.strokeStyle = '#17305c'
    c.fillStyle = '#d9b56a'
    for (const [text, u] of [
      ['HOME OF', 245],
      ['GAELS', 800],
    ]) {
      c.strokeText(text, u, 84, 440)
      c.fillText(text, u, 84, 440)
    }
    gaels(c, 560, 79, 74)
  })
}

export function footballTeams(scene) {
  const box = new T.BoxGeometry()
  const dome = new T.SphereGeometry(1, 12, 8)
  const cylinder = new T.CylinderGeometry(1, 1, 1, 12)
  const cup = new T.CylinderGeometry(1, 0.46, 1, 16, 1, true)
  const ring = new T.TorusGeometry(1, 0.16, 8, 16)
  const materials = new Map()
  function part(parent, shape, color, x, y, z, w, h, d) {
    if (!materials.has(color))
      materials.set(
        color,
        new T.MeshStandardMaterial({
          onBeforeCompile: lit,
          color,
          metalness: color === 0xe8ae30 ? 0.56 : 0.04,
          roughness: color === 0xe8ae30 ? 0.29 : 0.58,
          side: color === 0xe8ae30 ? T.DoubleSide : T.FrontSide,
        }),
      )
    const mesh = new T.Mesh(shape, materials.get(color))
    mesh.position.set(x, y, z)
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  const gold = 0xe8ae30,
    navy = 0x132b57,
    white = 0xe9ece9,
    red = 0xad243f
  function trophy(parent) {
    const award = new T.Group()
    parent.add(award)
    part(award, box, navy, 0, 0.048, 0, 0.38, 0.1, 0.31)
    part(award, box, gold, 0, 0.052, 0.158, 0.25, 0.048, 0.012)
    part(award, cylinder, gold, 0, 0.135, 0, 0.14, 0.077, 0.14)
    part(award, cylinder, gold, 0, 0.24, 0, 0.059, 0.19, 0.059)
    part(award, cup, gold, 0, 0.44, 0, 0.24, 0.25, 0.24)
    part(award, ring, gold, 0, 0.567, 0, 0.234, 0.234, 0.081).rotation.x = Math.PI / 2
    for (const side of [-1, 1]) part(award, ring, gold, side * 0.237, 0.47, 0, 0.11, 0.087, 0.14)
    return award
  }
  const actors = []
  function makePlayer(win, index, x, z, heading) {
    const jersey = win ? navy : 0x5c2b93
    const trim = win ? gold : white
    const skin = [0xbe8057, 0x72452c, 0xd9a374, 0x925d39][index % 4]
    const group = new T.Group()
    group.position.set(x, westGround(x, z), z)
    group.rotation.y = heading
    scene.add(group)
    const body = new T.Group()
    group.add(body)
    const helmet = new T.Group()
    helmet.position.set(0, 1.76, 0.035)
    body.add(helmet)
    part(helmet, dome, jersey, 0, 0.1, -0.04, 0.335, 0.338, 0.32)
    part(helmet, dome, skin, 0, -0.047, 0.086, 0.226, 0.206, 0.225)
    part(helmet, box, trim, 0, 0.407, -0.038, 0.075, 0.043, 0.24)
    part(helmet, box, trim, 0, 0.33, 0.15, 0.075, 0.028, 0.15).rotation.x = 0.7
    const mask = 0x373e51
    for (const h of [-0.103, -0.177]) part(helmet, box, mask, 0, h, 0.337, 0.504, 0.037, 0.04)
    const tears = []
    for (const side of [-1, 1]) {
      part(helmet, box, mask, side * 0.244, -0.087, 0.26, 0.042, 0.18, 0.15)
      part(helmet, box, 0x221c26, side * 0.092, 0.005, 0.284, 0.053, 0.035, 0.026)
      if (!win) tears.push(part(helmet, dome, 0x77d4f0, side * 0.105, -0.025, 0.29, 0.034, 0.085, 0.034))
    }
    part(body, box, jersey, 0, 1.25, 0, 0.66, 0.64, 0.42)
    part(body, box, jersey, 0, 1.52, 0, 0.78, 0.22, 0.49)
    part(body, box, trim, 0, 0.94, 0, 0.65, 0.095, 0.43)
    part(body, box, trim, 0, 1.32, 0.217, 0.2, 0.22, 0.02)
    part(body, box, jersey, 0, 1.32, 0.232, 0.076, 0.12, 0.012)
    const arms = []
    for (const side of [-1, 1]) {
      part(body, box, win ? gold : 0x684494, side * 0.173, 0.67, 0, 0.28, 0.51, 0.33)
      part(body, box, white, side * 0.175, 0.292, 0.01, 0.227, 0.36, 0.23)
      part(body, box, 0x272637, side * 0.175, 0.086, 0.09, 0.255, 0.17, 0.45)
      if (win) part(helmet, box, red, side * 0.3, 0.065, -0.04, 0.05, 0.11, 0.25)
      const arm = new T.Group()
      arm.position.set(side * 0.432, 1.47, 0)
      arm.rotation.z = side * 0.14
      body.add(arm)
      part(arm, dome, jersey, side * 0.035, -0.04, 0, 0.25, 0.202, 0.255)
      part(arm, box, trim, 0, -0.215, 0.005, 0.25, 0.089, 0.279)
      part(arm, box, skin, 0, -0.344, 0.016, 0.186, 0.25, 0.192)
      part(arm, box, win ? white : 0xdad9e1, 0, -0.515, 0.03, 0.189, 0.165, 0.191)
      arms.push(arm)
    }
    const award = win && index === 0 ? trophy(body) : null
    actors.push({ body, helmet, arms, tears, award, win, index })
  }

  // Both huddles sit near the field edges, clear of the goalposts and midfield.
  const groups = [
    { win: true, x: bowl.x + 23, z: bowl.z + 14 },
    { win: false, x: bowl.x - 23, z: bowl.z - 14 },
  ]
  for (const { win, x, z } of groups) {
    const heading = win ? -1.2 : 1.27
    makePlayer(win, 0, x, z, heading)
    // Three staggered arcs keep the front open around the captain and trophy.
    let index = 1
    for (const [count, radius, halfArc] of [
      [6, 2.55, 1.35],
      [7, 4.32, 1.47],
      [8, 6.15, 1.54],
    ]) {
      for (let spot = 0; spot < count; spot++) {
        const angle = heading + Math.PI + ((spot / (count - 1)) * 2 - 1) * halfArc
        const stagger = radius + Math.sin(index * 2.1) * 0.15
        makePlayer(
          win,
          index,
          x + Math.sin(angle) * stagger,
          z + Math.cos(angle) * stagger,
          angle + Math.PI + (index % 2 ? 0.18 : -0.18),
        )
        index++
      }
    }
  }
  return function animate(time) {
    for (const { body, helmet, arms, tears, award, win, index } of actors) {
      const beat = time * 5.4 + index * 1.7
      if (win) {
        body.position.y = (award ? 0.11 : 0.29) * Math.max(0, Math.sin(beat)) ** 2
        helmet.rotation.x = -0.12 + Math.sin(beat) * 0.08
        for (let i = 0; i < arms.length; i++) {
          const sign = i ? 1 : -1
          arms[i].rotation.x = award ? -2.55 : -2.45 + 0.53 * Math.sin(beat + i)
          arms[i].rotation.z = award ? -sign * 0.53 : sign * 0.47
        }
        if (award) {
          award.position.set(0, 1.97, 0.32)
          award.rotation.z = 0.07 * Math.sin(beat)
        }
      } else {
        body.position.y = -0.03 - 0.025 * Math.sin(beat)
        body.rotation.x = 0.19
        helmet.rotation.x = 0.28 + Math.sin(beat) * 0.085
        for (let i = 0; i < arms.length; i++) {
          arms[i].rotation.x = index % 3 === i ? -2.1 + 0.22 * Math.sin(beat) : -0.15 + 0.075 * Math.sin(beat)
          arms[i].rotation.z = index % 3 === i ? (i ? 1 : -1) * 0.46 : 0
        }
        tears.forEach((tear, i) => {
          const fall = (time * 1.8 + index * 0.14 + i * 0.47) % 1
          tear.position.y = -0.018 - fall * 0.19
          tear.scale.y = 0.085 * (1 - fall * 0.55)
        })
      }
    }
  }
}
