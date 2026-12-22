// Local metres, north up. Approximate footprints traced against the supplied site plan.
export const westStops = [
  [
    'Jean Royce Hall · Phase I',
    -78,
    240,
    -78,
    206,
    'Follow the courtyard walk to the red-brick residence houses.',
    0.131,
  ],
  [
    'Jean Royce Hall · Phase II',
    -144,
    105,
    -144,
    81,
    'Cross Hargreaves Way to the second residence cluster.',
    0.14,
  ],
  [
    'Richardson Stadium',
    -37,
    -184,
    -49,
    -184,
    'Start at the east concourse and follow the centre stairs down to the turf.',
    -0.21,
  ],
  [
    'Duncan McArthur Hall',
    33,
    230,
    33,
    198,
    'Explore the Faculty of Education complex facing Union Street.',
    0.14,
  ],
  ['John Orr Tower', 49, -8, 49, -47, 'Look for the high-rise beside the practice field.', 0.42],
  ['Practice field', -78, 35, -78, 3, 'Follow the tree line north toward the stadium.', 0.01],
].map(([name, x, z, tx, tz, tip, pitch], id) => ({ name, x, z, tx, tz, tip, pitch, id }))
export const westExtra = [
  { name: 'Richardson Stadium · Midfield', x: -70, z: -168, tx: -90, tz: -184, pitch: 0.01 },
  {
    name: 'Richardson Stadium · South end zone',
    x: -104,
    z: -123,
    tx: -114,
    tz: -197,
    pinX: -90,
    pinZ: -123,
    pitch: 0,
  },
]
export const westRoads = [
  [
    12,
    [
      [194, -420],
      [194, 0],
      [194, 241],
      [194, 380],
    ],
  ],
  [
    12,
    [
      [-320, 344],
      [-76, 308],
      [194, 241],
      [350, 202],
    ],
  ],
  [
    9,
    [
      [-49, 301],
      [-55, 251],
      [-119, 251],
      [-128, 241],
      [-128, 137],
      [-91, 108],
      [68, 23],
      [95, -8],
      [95, -239],
      [80, -277],
      [41, -292],
      [-179, -292],
      [-179, -78],
      [-213, 33],
      [-199, 41],
      [-111, 41],
      [-91, 67],
      [-91, 108],
    ],
  ],
  [
    8,
    [
      [95, -47],
      [194, -47],
    ],
  ],
  [
    7,
    [
      [95, -104],
      [-6, -104],
    ],
  ],
  [
    7,
    [
      [-55, 251],
      [116, 239],
      [156, 224],
      [194, 224],
    ],
  ],
  [
    4,
    [
      [-78, 204],
      [-78, 241],
      [34, 241],
      [34, 198],
    ],
  ],
  [
    4,
    [
      [-144, 81],
      [-144, 119],
      [-115, 119],
      [-115, 233],
      [-78, 233],
    ],
  ],
  [
    4,
    [
      [-115, 119],
      [-32, 119],
      [-32, 111],
      [76, 111],
      [138, 111],
      [171, 111],
      [171, 217],
      [34, 217],
    ],
  ],
  [
    4,
    [
      [49, -39],
      [49, 8],
      [138, 111],
    ],
  ],
  [
    4,
    [
      [49, 8],
      [-26, 8],
      [-26, -89],
      [-26, -184],
      [-26, -274],
      [84, -274],
    ],
  ],
  [
    4,
    [
      [-4, -184],
      [-26, -184],
      [-37, -184],
    ],
  ],
  [
    4,
    [
      [-115, 119],
      [-126, 34],
      [-126, -75],
      [-26, -75],
    ],
  ],
  [
    4,
    [
      [-26, 8],
      [-26, 111],
    ],
  ],
  [
    4,
    [
      [76, 111],
      [76, 217],
    ],
  ],
  [
    4,
    [
      [188, -302],
      [188, 219],
      [157, 236],
      [-74, 293],
    ],
  ],
]
export const lots = [
  [25, -184, 92, 139],
  [-158.5, -184, 12, 132],
  [139, 40, 72, 84],
  [18, 84, 66, 36],
  [-180, 165, 66, 83],
  [16, 265, 84, 25],
]
export const pitches = [
  [-90, -184, 76, 146],
  [-78, -23, 65, 96],
]
// x, z, width, depth, height, style
export const halls = []
for (const [x, z] of [
  [-98, 143],
  [-58, 143],
  [-98, 176],
  [-58, 176],
  [-98, 198],
  [-58, 198],
  [-98, 215],
  [-58, 215],
  [-160, 58],
  [-128, 58],
  [-160, 82],
  [-128, 82],
]) {
  halls.push(
    [x, z, 24, 14, 12.8, 'house'],
    [x + Math.sign(x < -110 ? -144 - x : -78 - x) * 9, z + 7, 6, 4, 13.6, 'stair'],
  )
}
halls.push(
  [-78, 168, 16, 68, 7, 'link'],
  [-78, 204, 16, 8, 8, 'lobby'],
  [-144, 69, 8, 34, 7, 'link'],
  [-144, 84, 8, 6, 8, 'lobby'],
  [-17, 168, 58, 47, 8, 'commons'],
  [28, 165, 63, 78, 13, 'education'],
  [37, 185, 74, 38, 11, 'education'],
  [113, 154, 59, 82, 14, 'education'],
  [71, 167, 26, 9, 7, 'link'],
  [49, -50, 22, 22, 52, 'tower'],
)

// Distances from midfield. The top landing is flush with the campus paths.
export const bowl = { x: -90, z: -184, halfWidth: 38, halfLength: 73, rows: 18, run: 0.8, rise: 0.35 }
const { x: cx, z: cz, halfWidth: w, halfLength: d, rows, run, rise } = bowl
export const depth = rows * rise
export const bank = rows * run
// All three seating banks share a playing surface, row count and top elevation.
export const cornerCut = 0.68
export const south = {
  start: cz + d + bank,
  deck: 3.4,
  run: 8.8,
  drop: 3.15,
  stairs: 25,
  stairWidth: 2.8,
  width: w + (1 - cornerCut) * bank,
}
south.back = south.start + south.deck
south.foot = south.back + south.run
south.apronEnd = south.foot + 14
export const pavilion = { x: cx, z: cz - d - 7.7, width: 62, length: 13.9 }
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
  const u = Math.abs(x - cx) - w
  const v = Math.abs(z - cz) - d
  const corner = z > cz ? (u + v) / (2 - cornerCut) : -Infinity
  const out = Math.max(0, u, v, corner)
  return Math.min(0, (out * rise) / run - depth)
}
const stands = [
  [cx, cz + d + bank / 2, 2 * w, bank, 1, 'stand'],
  [pavilion.x, pavilion.z, pavilion.width, pavilion.length, 4, 'pavilion'],
]
export const seats = []
for (const side of [-1, 1]) {
  stands.push([cx + side * (w + bank / 2), cz, bank, 2 * d, side < 0 ? 9 : 5, 'stand'])
  const span = d / 6
  for (let i = -6; i < 6; i++) {
    seats.push([cx + side * (w + bank / 2), cz + (i + 0.5) * span, bank, span - 2.2, side, false])
  }
}
for (let i = -3; i < 3; i++) {
  const span = w / 3
  seats.push([cx + (i + 0.5) * span, cz + d + bank / 2, span - 2.2, bank, 1, true])
}
export const footprints = [...halls, ...stands]
export const obstacles = [...halls, [pavilion.x, pavilion.z, pavilion.width, pavilion.length]]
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
export const westBlocked = (x, z, r = 0.34) => {
  const u = Math.abs(x - cx)
  const v = z - cz
  const bevel = cornerCut * bank
  const t = (u - w - bank - (v - d - bank)) / 2
  const onCornerRail =
    z > cz &&
    Math.abs(t) < bevel / 2 + r &&
    Math.abs(u + v - (w + d + 2 * bank - bevel)) < (r + 0.06) * Math.SQRT2
  return onCornerRail || overlaps(x, z, r, obstacles)
}
export const westFree = (x, z) =>
  Math.abs(x) < 230 &&
  Math.abs(z) < 313 &&
  !(z > south.back && z < south.foot && Math.abs(x - cx) < south.width && !onSouthStairs(x)) &&
  !westBlocked(x, z) &&
  !overlaps(x, z, 0.27, seats)
