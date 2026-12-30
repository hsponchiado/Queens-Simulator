import { near } from './map.js'
import { outlines } from './westOutlines.js'
// Local metres. Roads and buildings follow OpenStreetMap, turned 4° so the stadium runs due north.
export const westStops = [
  [
    'Jean Royce Hall · Phase I',
    -80.5,
    190,
    -57,
    190,
    'Follow the walk into the courtyard between the red and white houses.',
    0.1,
  ],
  [
    'Jean Royce Hall · Phase II',
    -86.1,
    69.5,
    -106,
    82.7,
    'Cross Stadium Lane to the second cluster of houses.',
    0.1,
  ],
  [
    'Richardson Stadium',
    -9,
    -198,
    -21,
    -198,
    'Start at the east concourse and follow the centre stairs down to the turf.',
    -0.21,
  ],
  [
    'Duncan McArthur Hall',
    78.9,
    239,
    78.9,
    205,
    'Head between the concrete wings to the coloured panels over the main doors.',
    0.1,
  ],
  ['John Orr Tower', 77, 7.3, 65.7, 1.9, 'Look for the sixteen-storey tower beside Hargreaves Way.', 0.42],
  ['Practice field', -49, 56, -49, 20, 'Follow the tree line north toward the stadium.', 0.01],
].map(([name, x, z, tx, tz, tip, pitch], id) => ({ name, x, z, tx, tz, tip, pitch, id }))
export const westExtra = [
  { name: 'Richardson Stadium · Midfield', x: -47, z: -182, tx: -67, tz: -198, pitch: 0.01 },
  {
    name: 'Richardson Stadium · South end zone',
    x: -81,
    z: -137,
    tx: -91,
    tz: -211,
    pinX: -67,
    pinZ: -137,
    pitch: 0,
  },
  { name: 'Lang Pavilion terrace', x: -67, z: -281, tx: -67, tz: -250, pitch: -0.12 },
  { name: 'Penitentiary Water Tower', x: 131.5, z: -11, tx: 131.5, tz: 4, pitch: 0.3 },
]
// Width, centre line and, for the two sides of the divided boulevard, one-way traffic.
export const westRoads = [
  // Sir John A. Macdonald Boulevard
  [
    8,
    [
      [118, -400],
      [145.7, -333],
      [153.1, -306.6],
      [160.3, -271.3],
      [162.5, -232.7],
      [163.1, -158.3],
      [165.3, -19.4],
      [166.2, 105.6],
      [167.9, 214],
      [168.5, 262],
      [176, 400],
    ],
    true,
  ],
  [
    8,
    [
      [188, 400],
      [180.5, 254],
      [180, 207.6],
      [179.3, 107.8],
      [177.4, -19.2],
      [176, -160.3],
      [175.3, -234.4],
      [172.9, -273.6],
      [167.2, -306.5],
      [159.1, -336.2],
      [133, -400],
    ],
    true,
  ],
  // Union Street
  [
    11,
    [
      [-298, 440],
      [-186, 384],
      [-100.9, 358.1],
      [-3, 323.3],
      [29.4, 311.3],
      [122, 278.2],
      [159.5, 262],
      [223, 243.6],
      [340, 200],
    ],
  ],
  // Hargreaves Way
  [
    7.5,
    [
      [-3, 323.3],
      [-9.8, 288.9],
      [-17.2, 250.7],
      [-24.5, 254.9],
      [-31.8, 255.5],
      [-63.3, 252.9],
      [-73.3, 250.1],
      [-81.7, 243.4],
      [-86.8, 232.6],
      [-87.6, 227],
      [-87.8, 163.4],
      [-86.5, 148.9],
      [-81.6, 137.9],
      [-70.9, 125.6],
      [-49.3, 111.6],
      [-12.4, 88],
      [60.2, 39.9],
      [73.7, 30.2],
      [84.3, 14.3],
      [90.5, -2.1],
      [92.5, -18.4],
      [91.9, -125.1],
      [92.1, -219.7],
      [90.5, -236.6],
      [85.8, -254],
      [78.9, -267.5],
      [70, -279.9],
      [60.4, -288.5],
      [43.6, -298.4],
      [20.9, -306],
      [-32.7, -320.3],
      [-50.5, -327.6],
      [-70.7, -343.9],
      [-80, -370],
    ],
  ],
  // Stadium Lane
  [
    6.5,
    [
      [-49.3, 111.6],
      [-54.2, 104.1],
      [-89.1, 52.7],
      [-100.4, 42.2],
      [-112.2, 35.8],
      [-123.8, 32.4],
      [-144.3, 32.1],
      [-153, 29.5],
      [-156, 20.2],
      [-156, -113.5],
      [-155, -287.6],
      [-155, -370],
    ],
  ],
  // Water Tower Lane, the Duncan McArthur Hall loop and the residence car park
  [
    7,
    [
      [92.5, -18.4],
      [165.3, -19.4],
    ],
  ],
  [
    6.5,
    [
      [-17.2, 250.7],
      [-2.9, 256.5],
      [16.4, 252.8],
      [38.6, 246],
      [80.2, 246.4],
      [82.2, 256.4],
      [87, 264.6],
      [93.5, 266.6],
      [105.9, 266.2],
      [113, 262.5],
      [114.4, 254.6],
      [108.2, 246.8],
      [80.2, 246.4],
    ],
  ],
  [
    6,
    [
      [-84.5, 143.5],
      [-107.2, 136],
      [-130.3, 100.6],
      [-142.7, 81.5],
      [-130.3, 67],
      [-129, 61],
      [-100.4, 42.2],
    ],
  ],
  // Residence walks
  [
    3,
    [
      [-9.1, 93.2],
      [-46, 116.8],
      [-67.5, 130.8],
      [-75.5, 138.5],
      [-79.6, 146],
      [-80.7, 156],
      [-81.2, 165],
    ],
  ],
  [
    4,
    [
      [-81.2, 165],
      [-81.2, 231],
      [-76.4, 239.5],
      [-70.5, 243.8],
      [-63, 245.8],
      [-31, 248],
      [-20, 243.5],
      [-2.5, 240.5],
      [78.9, 240.5],
      [132, 240.5],
      [148, 248.4],
    ],
  ],
  [
    3.4,
    [
      [-81.2, 190],
      [-59.2, 190],
    ],
  ],
  [
    3.4,
    [
      [-104, 81.4],
      [-73.2, 61],
    ],
  ],
  // Around Duncan McArthur Hall
  [
    5,
    [
      [78.9, 240.5],
      [78.9, 206.5],
    ],
  ],
  [
    4,
    [
      [-9.1, 93.2],
      [2, 118],
      [19, 126.3],
      [57.4, 126.5],
      [123, 127.5],
      [128, 127.5],
      [128, 212],
      [132, 240.5],
    ],
  ],
  [
    3,
    [
      [57.4, 126.5],
      [57.6, 156],
      [60, 165],
      [58, 174],
      [62, 183],
      [70, 188],
      [80, 188],
    ],
  ],
  [
    3,
    [
      [68.3, 240.5],
      [80.8, 285.3],
    ],
  ],
  // Union Street and boulevard sidewalks
  [
    3,
    [
      [-100, 346.5],
      [-16, 317.5],
      [13.5, 308.6],
      [30.6, 302.9],
      [80.8, 285.3],
      [130.7, 267.8],
      [148, 248.4],
      [160, 240],
      [190, 219.6],
    ],
  ],
  [
    3,
    [
      [187.9, -300],
      [187.9, 16.7],
      [188.2, 204.5],
      [190, 219.6],
      [194.3, 228],
      [208.7, 238.5],
    ],
  ],
  // North past John Orr Tower to the stadium
  [
    4,
    [
      [123, 127.5],
      [102.6, 98.4],
      [60.2, 39.9],
      [31.3, 0],
      [30.3, -115.8],
      [11, -135],
      [11, -240],
      [-9, -275],
    ],
  ],
  [
    3,
    [
      [31.3, 20],
      [45.7, 20],
      [66, 20],
      [77, 7.3],
      [67, 2.5],
    ],
  ],
  [
    3,
    [
      [77, 7.3],
      [100, 5],
      [104, -11.5],
      [155, -11.5],
    ],
  ],
  // Stadium concourse: along the east stand, behind Lang Pavilion and back past the media tower
  [
    4,
    [
      [11, -150],
      [-9, -150],
    ],
  ],
  [
    4,
    [
      [-9, -80],
      [-9, -275],
      [-9, -300],
    ],
  ],
  [
    3,
    [
      [-9, -300],
      [-132, -300],
      [-151, -300],
    ],
  ],
  [
    3,
    [
      [-132, -300],
      [-132, -150],
      [-127, -106],
      [-127, -75],
    ],
  ],
  [
    4,
    [
      [-67, -299],
      [-67, -326],
    ],
  ],
  // Practice fields
  [
    4,
    [
      [-9, -80],
      [-17.5, -66],
      [-17.5, 56],
      [-14, 84],
      [-9.1, 93.2],
    ],
  ],
  [
    4,
    [
      [-9, -80],
      [-26, -75],
      [-146, -75],
      [-146, 22],
      [-118, 25.5],
      [-96, 37.5],
      [-83.7, 49],
      [-48.8, 100.5],
      [-38.5, 111.8],
    ],
  ],
  [
    3,
    [
      [-17.5, 56],
      [-79, 56],
    ],
  ],
]
// Corners of a rectangle centred on x, z and turned clockwise as seen from above.
export function turned(x, z, w, d, angle = 0) {
  const c = Math.cos(angle) / 2,
    s = Math.sin(angle) / 2
  return [
    [-w, -d],
    [w, -d],
    [w, d],
    [-w, d],
  ].map(([a, b]) => [x + a * c - b * s, z + a * s + b * c])
}
// x, z, width, depth, turn
export const lots = [
  [49.5, -191.5, 61, 123],
  [59, -110, 43, 40],
  [59, -47, 45, 30],
  [39, 85.5, 66, 29, -0.551],
  [37, 278, 66, 32, -0.3],
  [129.5, 60, 43, 72],
  [-147, 110, 15, 90],
  [-126, 145, 27, 24],
]
export const yards = lots.map((lot) => turned(...lot))
export const pitches = [
  [-67, -198, 82, 158],
  [-48.9, -4.4, 56.4, 111.2],
  [-111.8, -23.5, 57.2, 83],
]
export const wood = [
  [-13, -70],
  [5.9, -85.1],
  [26, -67.7],
  [27, -8],
  [22.8, -1.3],
  [17.2, 6.7],
  [13.7, 51.4],
  [-13, 46],
]
// x, z and the way a seated person faces.
export const westBenches = [
  [75, 222, Math.PI / 2],
  [82.8, 222, -Math.PI / 2],
  [-61, 186.4, -Math.PI / 2],
  [-61, 193.6, -Math.PI / 2],
]
export const halls = outlines.map(([kind, h, p]) => {
  const xs = p.map((q) => q[0]),
    zs = p.map((q) => q[1])
  return { kind, h, p, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }
})

// Distances from midfield. The concourse is flush with the campus paths, the field well below it.
export const bowl = { x: -67, z: -198, halfWidth: 41, halfLength: 79, rows: 15, run: 0.9 }
const { x: cx, z: cz, halfWidth: w, halfLength: d, rows, run } = bowl
export const depth = 6.5
export const bank = rows * run
// The front row sits above a two-metre wall, so the stands are shallower than the aisles between them.
export const wall = 2
export const rowHeight = (i) => wall - depth + (i * (depth - wall)) / rows
// All three seating banks share a playing surface, row count and top elevation. The south corners are bevelled.
export const cornerCut = 0.68
export const south = {
  start: cz + d + bank,
  deck: 3.4,
  run: 8.8,
  drop: 3.15,
  stairs: (w * 2) / 3,
  stairWidth: 2.8,
  width: w + (1 - cornerCut) * bank,
}
south.back = south.start + south.deck
south.foot = south.back + south.run
south.apronEnd = south.foot + 14
// Lang Pavilion: its roof is a terrace at concourse level overlooking the north end zone.
export const pavilion = { x: cx, front: cz - d, back: cz - d - 20, width: 62 }
const clampUnit = (v) => Math.max(0, Math.min(1, v))
export function southApronHeight(x, z) {
  const cut = clampUnit((w + bank - Math.abs(x - cx)) / 7)
  const depression = clampUnit((z - south.start) / south.deck) * clampUnit((south.apronEnd - z) / 10)
  return -south.drop * cut * depression
}
function onSouthStairs(x) {
  return Math.abs(Math.abs(x - cx) - south.stairs) <= south.stairWidth / 2
}
export function westGround(x, z) {
  if (z > south.start) {
    if (z <= south.back && Math.abs(x - cx) <= south.width) return 0
    if (z > south.back && z <= south.foot && onSouthStairs(x))
      return (-south.drop * (z - south.back)) / south.run
    return southApronHeight(x, z)
  }
  if (z < pavilion.front && Math.abs(x - cx) <= pavilion.width / 2) return 0
  const u = Math.abs(x - cx) - w
  const v = Math.abs(z - cz) - d
  const corner = z > cz ? (u + v) / (2 - cornerCut) : -Infinity
  const out = Math.max(0, u, v, corner)
  return Math.min(0, (out * depth) / bank - depth)
}
const stands = [
  [cx, cz + d + bank / 2, 2 * w, bank, 1, 'stand'],
  [
    pavilion.x,
    (pavilion.front + pavilion.back) / 2,
    pavilion.width,
    pavilion.front - pavilion.back,
    6,
    'pavilion',
  ],
  [0, cz, 12, 65, 4, 'service'],
  [-142, cz, 15, 79, 4, 'service'],
]
// Blocks which stop the player, and every row in them as x, z, height, length and the way it faces.
export const seats = []
export const seatRows = []
for (const side of [-1, 1]) {
  stands.push([cx + side * (w + bank / 2), cz, bank, 2 * d, side < 0 ? 11 : 2, 'stand'])
  const span = d / 6
  for (let i = -6; i < 6; i++) {
    const z = cz + (i + 0.5) * span
    seats.push([cx + side * (w + bank / 2), z, bank, span - 2.2])
    for (let j = 0; j < rows; j++)
      seatRows.push([cx + side * (w + (j + 0.5) * run), z, rowHeight(j), span - 2.2, (-side * Math.PI) / 2])
  }
}
for (let i = -3; i < 3; i++) {
  const span = w / 3
  const x = cx + (i + 0.5) * span
  seats.push([x, cz + d + bank / 2, span - 2.2, bank])
  for (let j = 0; j < rows; j++)
    seatRows.push([x, cz + d + (j + 0.5) * run, rowHeight(j), span - 2.2, Math.PI])
}
// The south-east corner is filled with a wedge of benches. The south-west one is an open platform.
const bevel = (o) => [
  [cx + w + o, cz + d + o - cornerCut * o],
  [cx + w + o - cornerCut * o, cz + d + o],
]
export const wedge = [...bevel(3.6), ...bevel(bank).reverse()]
for (let j = 4; j < rows; j++) {
  const [a, b] = bevel((j + 0.5) * run)
  const length = cornerCut * Math.SQRT2 * (j + 0.5) * run - 0.9
  seatRows.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, rowHeight(j), length, (-3 * Math.PI) / 4])
}
// Outline, height and style of everything tall enough to fly around.
export const footprints = [
  ...halls.map(({ p, h, kind }) => [p, h, kind]),
  ...stands.map(([x, z, w, d, h, kind]) => [turned(x, z, w, d), h, kind]),
]
export const obstacles = [
  // Terrace rails, the walls below them and the clubhouse under the canopy.
  [pavilion.x, pavilion.front, pavilion.width, 0.6],
  ...[-1, 1].map((s) => [pavilion.x + (s * pavilion.width) / 2, pavilion.front - 7, 0.6, 14]),
  [pavilion.x, pavilion.back + 5, 46, 8],
  [0, cz, 12, 65],
  [-142, cz, 15, 79],
]
// Knee-high props, which stop people but not the camera behind them.
export const lowObstacles = []
export const rearRails = [
  [-south.width, -south.stairs - south.stairWidth / 2],
  [-south.stairs + south.stairWidth / 2, south.stairs - south.stairWidth / 2],
  [south.stairs + south.stairWidth / 2, south.width],
]
for (const [a, b] of rearRails) obstacles.push([cx + (a + b) / 2, south.back, b - a, 0.16])
for (const side of [-1, 1]) {
  obstacles.push([cx + side * south.width, (south.back + south.start) / 2, 0.14, south.deck])
  for (const edge of [-1, 1])
    obstacles.push([
      cx + side * south.stairs + (edge * south.stairWidth) / 2,
      south.back + south.run / 2,
      0.12,
      south.run,
    ])
}
const overlaps = (x, z, r, items) =>
  items.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r)
// Obstacles by 8 m square, for the many tests the camera makes. Late arrivals are filed as they come.
const squares = new Map(),
  REACH = 1
let filed = 0
function around(x, z, r) {
  if (r > REACH) return obstacles
  for (; filed < obstacles.length; filed++) {
    const [a, b, w, d] = obstacles[filed]
    for (let i = Math.floor((a - w / 2 - REACH) / 8); i <= (a + w / 2 + REACH) / 8; i++)
      for (let j = Math.floor((b - d / 2 - REACH) / 8); j <= (b + d / 2 + REACH) / 8; j++) {
        const id = i * 1000 + j
        if (!squares.has(id)) squares.set(id, [])
        squares.get(id).push(obstacles[filed])
      }
  }
  return squares.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) ?? []
}
export const westBlocked = (x, z, r = 0.34) => {
  const u = Math.abs(x - cx)
  const v = z - cz
  const bevel = cornerCut * bank
  const t = (u - w - bank - (v - d - bank)) / 2
  const onCornerRail =
    z > cz &&
    Math.abs(t) < bevel / 2 + r &&
    Math.abs(u + v - (w + d + 2 * bank - bevel)) < (r + 0.06) * Math.SQRT2
  return (
    onCornerRail ||
    overlaps(x, z, r, around(x, z, r)) ||
    halls.some((b) => x > b.x0 - r && x < b.x1 + r && z > b.z0 - r && z < b.z1 + r && near(x, z, b.p, r))
  )
}
// Far enough south for the whole of Union Street.
export const westEnd = 345
export const westFree = (x, z) =>
  Math.abs(x) < 230 &&
  z > -313 &&
  z < westEnd &&
  !(z > south.back && z < south.foot && Math.abs(x - cx) < south.width && !onSouthStairs(x)) &&
  !westBlocked(x, z) &&
  !overlaps(x, z, 0.34, lowObstacles) &&
  !overlaps(x, z, 0.27, seats) &&
  !near(x, z, wedge, 0.27)
