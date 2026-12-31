import { westGround, westBlocked, westFree } from './westPlan.js'
export let onWest = false
export function setWest(value) {
  onWest = value
}
import data from './data.json' with { type: 'json' }
export const { trees, shore } = data
// Fill the spurious hollow under Jeffery Hall, blending back to the survey
// beyond its entrances. The mesh, foundations and walkers use the same grid.
export const heights = data.heights.map((row, j) =>
  row.map((h, i) => {
    const step = 1200 / (data.heights.length - 1)
    const x = i * step - 600,
      z = j * step - 600
    const edge = Math.max(-90 - x, x + 60, -5 - z, z - 30, 0)
    if (edge >= 10) return h
    const grade = -0.76 - (z + 5) * 0.009
    return h + (Math.max(h, grade) - h) * (1 - edge / 10)
  }),
)
// The short segment past the JDUC rear doors is part of Athlete’s Walk.
export const roads = data.roads.map(([width, points]) =>
  width === 7 && points[0][0] === -36.7 && points.at(-1)[1] === -320.41
    ? [4.4, points.slice(1)]
    : [width, points],
)
// The parking polygon at Goodes overlaps the school and its west lawn.
export const land = data.land
  .filter(([k, p]) => !(k === 'lot' && p[0][0] === -213.39 && p[0][1] === -280.72))
  // The mapped lot around Nixon Field is a pedestrian sideline.
  .map(([k, p]) => (k === 'lot' && p[0][0] === -23.24 && p[0][1] === 69.19 ? ['plaza', p] : [k, p]))
export function segmentDistance(x, z, a, b) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz)
}

// Use the same widths and rounded ends as the asphalt painted in landscape().
const streets = roads.filter(([width]) => width >= 6)
export function overlapsStreet(x, z, radius) {
  return streets.some(([width, points]) =>
    points.some((b, i) => i > 0 && segmentDistance(x, z, points[i - 1], b) <= width / 2 + radius),
  )
}
// An unnamed duplicate inside Brant House used to protrude through the roof
// and push the flight camera up over an invisible tower.
export const buildings = data.buildings
  .map(([name, ...geometry]) => [name === 'Abrhamsky House' ? 'Abramsky House' : name, ...geometry])
  .filter(
    // The former second-storey bridge between the Fleming wings was removed.
    ([name, height, p]) =>
      !(name === 'Fleming Hall' && height === 7) && (name || height !== 34 || p[0][0] !== -386.11),
  )
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export const randGen = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
export function terrain(x, z) {
  // Follow the exact diagonal of each pair of triangles in the terrain mesh.
  const cells = heights.length - 1
  const u = clamp(((x + 600) * cells) / 1200, 0, cells)
  const v = clamp(((z + 600) * cells) / 1200, 0, cells)
  const i = Math.min(cells - 1, Math.floor(u)),
    j = Math.min(cells - 1, Math.floor(v))
  const a = u - i,
    b = v - j
  const north = heights[j],
    south = heights[j + 1]
  return a + b <= 1
    ? north[i] * (1 - a - b) + north[i + 1] * a + south[i] * b
    : south[i + 1] * (a + b - 1) + north[i + 1] * (1 - b) + south[i] * (1 - a)
}
// Distances run from the Goodes doors toward Union Street.
export const smith = { x: -176.15, z: -234, angle: -0.048, start: 5.6, end: 28, width: 5.51 }
const cos = Math.cos(smith.angle),
  sin = Math.sin(smith.angle)
smith.base = terrain(smith.x, smith.z)
smith.bottom = terrain(smith.x - sin * 29, smith.z + cos * 29)
smith.top = smith.base + 0.04
smith.landing = smith.bottom + 0.33
export function smithGrade(d) {
  return mix(smith.top, smith.landing, (d - smith.start) / (smith.end - smith.start))
}
// Beamish-Munro: u runs toward Union, d toward Division.
export const beamish = {
  x: 181.88,
  z: -233.73,
  angle: 0.051,
  landing: -0.51,
  edge: 4.85,
  stairs: 11.6,
  width: 4.6,
  rise: 0.45,
}
const bs = Math.sin(beamish.angle),
  bc = Math.cos(beamish.angle)
function beamishPoint(u, d) {
  return [beamish.x - bs * u - bc * d, beamish.z + bc * u - bs * d]
}
export function beamishGrade(u) {
  if (u > 18.2) return mix(-0.23, -0.36, (u - 18.2) / 7.1)
  return mix(beamish.landing, -0.23, clamp((u - 14) / 4.2, 0, 1))
}
export const ellis = {
  x: -64.53,
  z: -34,
  ivy: { left: 6.3, right: 22.5, depth: 7.45, top: 6.48 },
  // Each rectangle shares its walking heights with the entrance geometry.
  approach: [
    { left: -7.4, right: 3.9, back: 7.1, front: 9.5, low: 0.31, high: 1.38, steps: 6 },
    { left: -7.4, right: 3.9, back: 5.35, front: 7.1, low: 1.38, high: 1.38 },
    { left: -5.7, right: 3.9, back: 3.59, front: 5.35, low: 1.38, high: 2.26, steps: 5 },
    { left: -5.7, right: 5.05, back: 0.48, front: 3.59, low: 2.26, high: 2.26 },
    { left: 3.9, right: 5.85, back: 3.59, front: 9.45, low: 2.26, high: 2.26 },
    { left: 5.85, right: 19.55, back: 7.65, front: 9.45, low: 1.18, high: 2.26, side: true },
    { left: 19.55, right: 20.83, back: 7.65, front: 9.45, low: 0.74, high: 1.18, side: true, steps: 3 },
  ],
}
export function ellisApproachHeight(section, u, d) {
  const { left, right, back, front, low, high, steps, side } = section
  const t = clamp(side ? (right - u) / (right - left) : (front - d) / (front - back), 0, 1)
  return mix(low, high, steps ? Math.min(1, (Math.floor(t * steps) + 1) / steps) : t)
}
export function ground(x, z) {
  if (onWest) return westGround(x, z)
  const h = terrain(x, z)
  const ellisDepth = x - ellis.x
  if (ellisDepth >= 0.48 && ellisDepth <= 9.5 && z > -55 && z < -26) {
    const u = ellis.z - z
    for (const section of ellis.approach) {
      if (
        u >= section.left &&
        u <= section.right &&
        ellisDepth >= section.back &&
        ellisDepth <= section.front
      )
        return Math.max(h, ellisApproachHeight(section, u, ellisDepth))
    }
  }
  if (x > 174 && x < 193 && z > -230 && z < -206) {
    const dx = x - beamish.x,
      dz = z - beamish.z
    const u = bc * dz - bs * dx,
      d = -bc * dx - bs * dz
    if (u >= 5 && u <= 25.3 && d >= -9.5 && d <= beamish.edge)
      return u > 18.2 ? Math.max(h, beamishGrade(u)) : beamishGrade(u)
    if (Math.abs(u - beamish.stairs) <= beamish.width / 2 && d > beamish.edge && d < beamish.edge + 0.96) {
      const step = Math.floor((d - beamish.edge) / 0.32)
      return beamish.landing + ((step + 1) * beamish.rise) / 3
    }
  }
  // Three broad steps circle the library entrance and run out into the higher ground on Union Street.
  if (x > -58.2 && x < -45 && z > -253 && z < -228) {
    const r = Math.hypot(x - rotunda.x, z - rotunda.z)
    if (r < 11.5) return Math.max(h, rotunda.floor - 0.13 * Math.max(0, Math.ceil((r - 10.7) / 0.4)))
  }
  if (x > -180 && x < -171 && z > -229 && z < -204) {
    const u = (x - smith.x) * cos + (z - smith.z) * sin
    const d = (z - smith.z) * cos - (x - smith.x) * sin
    if (Math.abs(u) <= smith.width / 2 && d >= smith.start && d < smith.end + 0.96) {
      const rise = Math.ceil((smith.end + 0.96 - d) / 0.32) * 0.11
      return Math.max(h, d <= smith.end ? smithGrade(d) : smith.bottom + rise)
    }
  }
  return h
}
export function inside(x, z, p) {
  let hit = false
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      [c, d] = p[j]
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) hit = !hit
  }
  return hit
}
// The box around each outline, kept because most spots lie well outside it.
const boxes = new WeakMap()
function boxOf(p) {
  let b = boxes.get(p)
  if (!b) {
    b = [Infinity, Infinity, -Infinity, -Infinity]
    for (const [x, z] of p) b = [Math.min(b[0], x), Math.min(b[1], z), Math.max(b[2], x), Math.max(b[3], z)]
    boxes.set(p, b)
  }
  return b
}
export function near(x, z, p, r) {
  const b = boxOf(p)
  if (x < b[0] - r || z < b[1] - r || x > b[2] + r || z > b[3] + r) return false
  if (inside(x, z, p)) return true
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [a, b] = p[i],
      u = p[j][0] - a,
      v = p[j][1] - b
    const t = clamp(((x - a) * u + (z - b) * v) / (u * u + v * v || 1), 0, 1)
    if ((x - a - t * u) ** 2 + (z - b - t * v) ** 2 < r * r) return true
  }
  return false
}
export const water = [...shore, [900, 850], [-900, 850]]
export const box = (x, z, w, d) => [
  [x - w / 2, z - d / 2],
  [x + w / 2, z - d / 2],
  [x + w / 2, z + d / 2],
  [x - w / 2, z + d / 2],
]
// The shop and the adjoining Earl Street house share a mapped roof outline.
export const marketLot = buildings.find(([, , p]) => p[0][0] === 318.14 && p[0][1] === -414.4)[2]
export const marketEntry = [
  [315.02, -402.51],
  [318.61, -406.04],
]
const solidBlocks = new Map()
// Beds, bins and other knee-high props stop people but not the camera behind them.
const lowBlocks = new Map()
const key = (x, z) => x * 1000 + z
export function addBlock(p, low = false) {
  const blocks = low ? lowBlocks : solidBlocks
  const xs = p.map((a) => a[0]),
    zs = p.map((a) => a[1])
  for (let i = Math.floor((Math.min(...xs) - 3) / 25); i <= Math.floor((Math.max(...xs) + 3) / 25); i++)
    for (let j = Math.floor((Math.min(...zs) - 3) / 25); j <= Math.floor((Math.max(...zs) + 3) / 25); j++) {
      const k = key(i, j)
      if (!blocks.has(k)) blocks.set(k, [])
      blocks.get(k).push(p)
    }
}
// Stauffer Library follows its mapped outline. The model and the collisions share these measures.
// The stone arcade on Union Street: u runs east along the front of its piers and d toward the street.
const front = { x: -92.73, z: -231.97, angle: 0.2348 }
export const arcade = {
  ...front,
  dx: Math.cos(front.angle),
  dz: -Math.sin(front.angle),
  end: 26.5,
  bay: 3.963,
}
const alongArcade = (u, d) => [
  arcade.x + arcade.dx * u - arcade.dz * d,
  arcade.z + arcade.dz * u + arcade.dx * d,
]
// Three stone blocks and two glass bays ring the entrance: heading, width and depth of each.
export const rotunda = {
  x: -57.75,
  z: -240.74,
  floor: 2.36,
  face: 8.6,
  parts: [
    [Math.PI / 4, 6.2, 4.6, true],
    [(3 * Math.PI) / 4, 6.2, 4.6, true],
    [-Math.PI / 4, 6.2, 4.6, true],
    [Math.PI / 2, 3.5, 3.6, false],
    [0, 3.5, 3.6, false],
  ],
}
// The street trees along Union Street and University Avenue, then the middles of the stone bays on
// the avenue and of the paired stair towers.
export const libraryTrees = trees.filter(([x, z]) => x > -116 && x < -48 && z < -220 && z > -306)
export const libraryBays = Array.from({ length: 7 }, (_, i) => -256.6 - 8.43 * i)
export const libraryTowers = [-243.7, -249.5, -277.8, -283.65, -311.85, -317.95]
// Columns under the pavilion at the north end, along the avenue and along the lane.
export const libraryColumns = [
  ...[-313.15, -318.15, -320.8, -323.5, -326.2, -331].map((z) => [-50.4, z]),
  ...[-54.8, -57.8, -62.2, -65.2, -69].map((x) => [x, -331]),
]
function libraryBlocks() {
  const pier = (u0, u1, d0, d1) =>
    addBlock([alongArcade(u0, d0), alongArcade(u1, d0), alongArcade(u1, d1), alongArcade(u0, d1)])
  const between = (x0, x1, z0, z1, low) => addBlock(box((x0 + x1) / 2, (z0 + z1) / 2, x1 - x0, z1 - z0), low)
  const { end, bay } = arcade
  for (let i = 0; i < 14; i++) pier(i * bay - end + 0.06, i * bay - end + 1.42, -1.72, -0.02)
  for (let i = 1; i < 4; i++) pier(0.02 - end, 1.72 - end, -1.42 - i * 4.1, -0.06 - i * 4.1)
  addBlock([
    alongArcade(-23.2, -3.2),
    alongArcade(26.2, -3.2),
    [-66, -246],
    [-108, -246],
    alongArcade(-23.2, -15.6),
  ])
  addBlock([
    [-120.5, -242],
    [-107, -242],
    [-107, -258.8],
    [-122.3, -255.1],
  ])
  between(-107.6, -62, -318.8, -242)
  between(-107.6, -82.4, -319.6, -318)
  // Fins between the tall windows on Alfred Street.
  for (let j = 1; j < 6; j++) between(-108.35, -107, -276.43 + j * 4.157, -275.81 + j * 4.157)
  for (const z of libraryTowers) between(-111.8, -107, z - 1.68, z + 1.68)
  between(-111.6, -107, -310.3, -285.3, true)
  for (const z of libraryBays)
    for (const s of [-1, 1]) between(-61.6, -60, z + s * 1.62 - 0.38, z + s * 1.62 + 0.38)
  // The mapped walk continues beneath the pavilion.
  between(-69.4, -54.5, -325.6, -312.6)
  between(-79.4, -69, -326, -319)
  for (const x of [-79, -72]) between(x - 0.35, x + 0.35, -329.1, -328.7)
  for (const [x, z] of libraryColumns) between(x - 0.55, x + 0.55, z - 0.55, z + 0.55)
  between(-69, -50.4, -331.3, -331.1)
  const { x, z, face } = rotunda
  for (const [a, w, deep] of rotunda.parts)
    addBlock(
      [
        [face, -1],
        [face, 1],
        [face - deep, 1],
        [face - deep, -1],
      ].map(([r, s]) => [
        x + r * Math.cos(a) - ((s * w) / 2) * Math.sin(a),
        z + r * Math.sin(a) + ((s * w) / 2) * Math.cos(a),
      ]),
    )
  addBlock(
    Array.from({ length: 16 }, (_, i) => [
      x + 6.6 * Math.cos((i * Math.PI) / 8),
      z + 6.6 * Math.sin((i * Math.PI) / 8),
    ]),
  )
  between(-68.6, -62, -246, -238.4)
  between(-66, -61, -252, -243)
}
// Recess the ARC lobby between the two wings to open the pedestrian forecourt.
for (const [name, , p] of buildings) {
  if (name.includes('Recreation Centre') && p.some(([x, z]) => x === 44.47 && z === -324.41)) {
    p.splice(7, 4, [52.2, -338.4], [41.54, -339.28])
  }
  // The mapped outline includes Ellis Hall's low annex. Its custom geometry
  // supplies that part of the building below the main roof.
  if (name === 'Ellis Hall') {
    const annex = p.findIndex(([x, z]) => x === -57.62 && z === -52.23)
    if (annex >= 0) p.splice(annex, 2)
  }
  // Cut the walk-through corner out of both the generated walls and collision ring.
  if (name === 'Beamish-Munro Hall') {
    const corner = p.findIndex(([x, z]) => x === 183.45 && z === -209.14)
    if (corner >= 0)
      p.splice(corner, 1, beamishPoint(25.6, -9.5), beamishPoint(17, -9.5), beamishPoint(17, -2))
  }
  if (name === 'Stauffer Library') {
    libraryBlocks()
  } else if (p === marketLot) {
    addBlock([p[0], marketEntry[1], marketEntry[0], ...p.slice(4)])
    addBlock(box(318.61, -402.47, 0.16, 0.16))
  } else addBlock(p)
}
addBlock(box(-12, 27, 3, 7))
export const blocked = (x, z, r = 0.34) => (onWest ? westBlocked(x, z, r) : mainBlocked(x, z, r))
const mainBlocked = (x, z, r = 0.34, blocks = solidBlocks) =>
  blocks.get(key(Math.floor(x / 25), Math.floor(z / 25)))?.some((p) => near(x, z, p, r)) || false
export const free = (x, z) => (onWest ? westFree(x, z) : mainFree(x, z))
export const mainFree = (x, z) =>
  x > -510 &&
  x < 421 &&
  z > -454 &&
  z < 500 &&
  !mainBlocked(x, z) &&
  !mainBlocked(x, z, 0.34, lowBlocks) &&
  !(z > 275 && inside(x, z, water))
// each destination has an arrival point and a point of interest
export const stops = [
  [
    'Grant Hall',
    -29.4,
    -33.5,
    -12.8,
    27,
    'Look up at the clock tower above the arched entrance on University Avenue.',
  ],
  [
    'Ontario Hall',
    -41,
    -62,
    -11,
    -61,
    'Find the twin turrets and the stone arcade just north of Grant Hall.',
  ],
  [
    'Douglas Library',
    -42,
    -151,
    -9,
    -148,
    'Stand at the southeast corner of Union and University beside the limestone library.',
  ],
  [
    'Stauffer Library',
    -33,
    -211,
    -54,
    -238,
    'Look for three stone pillars above a glass canopy, across Union Street from Dunning Hall.',
  ],
  [
    'Goodes Hall',
    -175.4,
    -194.5,
    -171.5,
    -231,
    'Head west along Union Street to the home of the Smith School of Business.',
  ],
  ['Victoria Hall', -268, 113, -274, 78.55, 'Cross to the residence side of campus, south of Tindall Field.'],
  ['Nixon Field', 7, 129, 6.4, 111.22, 'Visit the rugby field just south of Kingston Hall.'],
  ['Theological Hall', 127, 94, 129, 52, 'Find the stone towers overlooking the east end of Nixon Field.'],
  ['Summerhill', 213, 52, 213, 17, 'Walk across the lawn toward the historic house east of Grant Hall.'],
].map(([name, x, z, tx, tz, tip], id) => ({ name, x, z, tx, tz, tip, id }))
export const extra = [
  ['ARC · Queen’s Centre', 45.45, -323.8, 46.9, -338.8],
  ['Mitchell Hall', 78, -186, 78.7, -222],
  ['Tindall Field', -222.5, -80.2, -240.94, -75.62],
  ['Kingston Hall', 24, 87, 24, 52],
  ['Lake Ontario', -70, 393, -70, 480],
  ['Biosciences Complex', 368, -4, 339, -12.6],
  ['Goodwin Hall', 208, -168, 225, -203],
  ['Jeffery Hall', -36, 17, -66, 10, 0.147],
  ['Ban Righ Hall', -63, 98, -83, 131, 0.16],
  ['Stirling Hall', -180, 102, -205, 136, 0.115],
  ['Chernoff Hall', -282, 116, -292, 153, 0.171],
  ['Ellis Hall', -36, -27, -64, -31, 0.123],
  ['Mackintosh-Corry Hall', -137, 48, -148, 15, 0.205],
  ['JDUC · Union St', -22, -193, 0, -231, 0.17],
  ['Walter Light Hall', 256, -163, 270, -201, 0.183],
  ['Beamish-Munro Hall', 150, -204, 182, -224, 0.131],
  ['Miller Hall', 172, -198, 199, -159, 0.186],
  ['Gordon Hall', 49, -212, 58, -173, 0.165],
  ['Adelaide Hall', -34, 209, -63, 195, 0.161],
  ['Brant House', -356, 248, -374, 268, 0.279],
  ['Chown Hall', -142, 244, -146, 214, 0.174],
  ['David C. Smith House', -244, 238, -278, 261, 0.185],
  ['Endaayaan – Tkanónsote', -355, -43, -395, -38, 0.151],
  ['Gordon-Brockington House', -480, 284, -461, 302, 0.241],
  ['Harkness Hall', -199, -415, -208, -437, 0.118],
  ['Leggett Hall', -193, 221, -205, 252, 0.173],
  ['Leonard Hall', -428, 135, -417, 165, 0.207],
  ['McNeill House', -352, 221, -386, 224, 0.14],
  ['Morris Hall', -341, 345, -372, 336, 0.14],
  ['Waldron Tower', 341, 366, 314, 327, 0.312],
  ['Watts Hall', -376, 198, -344, 206, 0.179],
  ['JDUC · University Ave', -42, -270, -20, -292, 0.201],
  ['Abramsky Hall', 262, 56, 284, 43, 0.16],
  ['Agnes Etherington Art Centre', -32, 86, -69, 79, 0.167],
  ['Botterell Hall', 249, 123, 275, 154, 0.301],
  ['Sinclair Cancer Research Institute', 332, 271, 317, 248, 0.16],
  ['Carruthers Hall', 105, 1, 118, -24, 0.142],
  ['Cataraqui Building', 370, 61, 345, 48, 0.097],
  ['Clark Hall', 116, -54, 105, -66, 0.195],
  ['Craine Building', 277, -35, 253, -47, 0.18],
  ['Dupuis Hall', 158, -263, 181, -277, 0.153],
  ['Etherington Hall', 100, 156, 88, 183, 0.147],
  ['Fleming Hall', 60, -6, 59, -39, 0.153],
  ['Harrison-LeCaine Hall', -156, 117, -140, 96, 0.16],
  ['Humphrey Hall', 267, -97, 250, -109, 0.209],
  ['Jackson Hall', 129, -76, 151, -65, 0.198],
  ['Kathleen Ryan Hall', 207, -31, 211, -55, 0.15],
  ['Kinesiology and Health Studies', 180, -315, 153, -310, 0.189, 153, -306],
  ['LaSalle Building', -58, 211, -67, 238, 0.109, -72, 257],
  ['Louise D. Acton Building', 251, 237, 282, 238, 0.132],
  ['MacGillivray-Brown Hall', 337, -366, 321, -354, 0.131],
  ['McLaughlin Hall', -34, 195, -20, 228, 0.156, -16, 241],
  ['Nicol Hall', 96, -102, 110, -125, 0.272, 107, -143],
  ['Old Medical Building', 135, -24, 160, -28, 0.144],
  ['School of Medicine', 246, 122, 287, 100, 0.175],
  ['Richardson Laboratory', 141, 151, 128, 181, 0.182],
  ['Robert Sutherland Hall', -198, -200, -179, -171, 0.188],
  ['The Law Building', -131, -214, -132, -187, 0.215],
  ['John Watson Hall', -172, 81, -181, 55, 0.214],
  ['ASUS Offices', -39, -357, -24, -361, 0.165, -24, -367],
  ['Abramsky House', 368, 113, 347, 106, 0.163],
  ['Ban Righ Centre', -141, 116, -135, 136, 0.146],
  ['Campus Bookstore', 123, -101, 115, -108, 0.014, 115, -104],
  ['Central Heating Plant', 14, 348, 73, 371, 0.323],
  ['Environmental Health & Safety Building', -390, 102, -376, 105, 0.21],
  ['Four Directions Indigenous Student Centre', 355, -106, 332, -111, 0.123, 332, -115],
  ['Geneva House', -246, -184, -264, -184, 0.18],
  ['Grey House', -199, 115, -208, 95, 0.153],
  ['Macklem House', 396, 338, 370, 322, 0.138],
  ['Physical Plant Services Shed', -180, 226, -188, 210, 0.094],
  ['Queen’s Community Housing Office', -43, -345, -23, -335, 0.163],
  ['Rideau Building', -224, 252, -242, 233, 0.163],
  ['The Grad Club', 347, -182, 328, -192, 0.164],
  ['University Club', -129, 248, -118, 266, 0.174],
  ['Yellow House', -53, 212, -48, 230, 0.116, -49, 230],
  ['Former KCVI', -270, -360, -243, -357, 0.18, -243, -350],
  ['Mitchell Hall & Kin · Division St', 164, -241, 118, -268, 0.19, 120, -254],
].map(([name, x, z, tx, tz, pitch, pinX, pinZ]) => ({ name, x, z, tx, tz, pitch, pinX, pinZ }))
// Offset pins in tight groups without changing the camera aim.
export function mapPin(place) {
  return [place.pinX ?? place.tx, place.pinZ ?? place.tz]
}
export function canvas(size, paint, h = size) {
  const c = document.createElement('canvas')
  c.width = size
  c.height = h
  paint(c.getContext('2d'))
  return c
}
export function path(c, p, fill, line, width) {
  c.beginPath()
  for (let [x, z] of p) c.lineTo(x, z)
  if (fill) {
    c.fillStyle = fill
    c.fill()
  }
  if (line) {
    c.strokeStyle = line
    c.lineWidth = width
    c.stroke()
  }
}
export function drawMap(c) {
  c.fillStyle = '#a9c995'
  c.fillRect(-600, -600, 1200, 1200)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  path(c, water, '#75bace')
  for (let [k, p] of land) path(c, p, k === 'pitch' ? '#80b87b' : '#e6e1cc')
  for (let [w, p] of roads) path(c, p, null, w >= 6 ? '#fffff9' : '#eee9d3', w >= 6 ? w + 2 : w)
  for (let [, , p] of buildings) path(c, p, '#baae99', '#998e80', 0.65)
}
