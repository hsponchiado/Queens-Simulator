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
      [-90, -184],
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
  [34, -190, 76, 148],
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
// Only the practice-field end continues above the original concourse.
export const south = { start: cz + d + bank, rows: 10, deck: 2.4, stairs: (w * 2) / 3, stairWidth: 2.6 }
south.run = south.rows * run
south.height = south.rows * rise
south.back = south.start + south.run + south.deck
export function southHeight(x, z) {
  const u = Math.abs(x - cx),
    v = z - south.start
  const up = Math.min(1, Math.max(0, v / south.run))
  const down = Math.max(0, z - south.back)
  // Grass shoulders slope away from the deck into the practice lawn.
  return south.height * Math.max(0, up - down / south.run) * Math.max(0, 1 - Math.max(0, u - w) / 18)
}
export function westGround(x, z) {
  if (z > south.start) return southHeight(x, z)
  const out = Math.max(Math.abs(x - cx) - w, Math.abs(z - cz) - d)
  // Interpolate between half-steps for a smooth camera and bike ride.
  return Math.min(0, (Math.max(0, out) * rise) / run - depth)
}
const stands = []
export const seats = []
for (const side of [-1, 1]) {
  stands.push(
    [cx + side * (w + bank / 2), cz, bank, 2 * d, side < 0 ? 9 : 5, 'stand'],
    [cx, cz + side * (d + bank / 2), 2 * (w + bank), bank, 1, 'stand'],
  )
  if (side === 1)
    stands.push([
      cx,
      south.start + (south.run + south.deck) / 2,
      2 * w,
      south.run + south.deck,
      south.height + 1,
      'stand',
    ])
  // Leave a broad central stair and regular aisles in every section.
  for (const end of [true, false]) {
    const count = end ? 3 : 6
    const span = (end ? w : d) / count
    for (let i = -count; i < count; i++) {
      const u = (i + 0.5) * span
      const width = span - 2.3
      const extent = bank + (end && side === 1 ? south.run : 0)
      const offset = (end ? d : w) + extent / 2
      seats.push(
        end
          ? [cx + u, cz + side * offset, width, extent, side, end]
          : [cx + side * offset, cz + u, bank, width, side, end],
      )
    }
  }
}
export const footprints = [...halls, ...stands]
export const obstacles = [...halls]
// The back edge of the deck is fenced except at the two stair landings.
const opening = south.stairWidth / 2
const outer = w - south.stairs - opening
obstacles.push([cx, south.back, 2 * (south.stairs - opening), 0.14])
for (const dir of [-1, 1]) {
  obstacles.push([cx + dir * (w - outer / 2), south.back, outer, 0.14])
  for (const side of [-1, 1])
    obstacles.push([cx + dir * south.stairs + side * opening, south.back + south.run / 2, 0.12, south.run])
}
const overlaps = (x, z, r, items) =>
  items.some(([a, b, w, d]) => Math.abs(x - a) < w / 2 + r && Math.abs(z - b) < d / 2 + r)
export const westBlocked = (x, z, r = 0.34) => overlaps(x, z, r, obstacles)
export const westFree = (x, z) =>
  Math.abs(x) < 230 &&
  Math.abs(z) < 313 &&
  !(
    z > south.back &&
    z < south.back + south.run &&
    Math.abs(x - cx) < w + 0.3 &&
    Math.abs(Math.abs(x - cx) - south.stairs) > opening
  ) &&
  !westBlocked(x, z) &&
  !overlaps(x, z, 0.27, seats)
