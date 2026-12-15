import data from './data.json' with { type: 'json' }
export const { buildings, roads, land, trees, shore, heights } = data
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const mix = (a, b, t) => a + (b - a) * t
export const randGen = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
export function ground(x, z) {
  const u = clamp((x + 600) / 20, 0, 59.999),
    v = clamp((z + 600) / 20, 0, 59.999),
    i = u | 0,
    j = v | 0
  return mix(
    mix(heights[j][i], heights[j][i + 1], u - i),
    mix(heights[j + 1][i], heights[j + 1][i + 1], u - i),
    v - j,
  )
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
export function near(x, z, p, r) {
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
const blocks = new Map()
const key = (x, z) => x * 1000 + z
export function addBlock(p) {
  const xs = p.map((a) => a[0]),
    zs = p.map((a) => a[1])
  for (let i = Math.floor((Math.min(...xs) - 3) / 25); i <= Math.floor((Math.max(...xs) + 3) / 25); i++)
    for (let j = Math.floor((Math.min(...zs) - 3) / 25); j <= Math.floor((Math.max(...zs) + 3) / 25); j++) {
      const k = key(i, j)
      if (!blocks.has(k)) blocks.set(k, [])
      blocks.get(k).push(p)
    }
}
for (const [, , p] of buildings) addBlock(p)
addBlock(box(-12, 27, 3, 7))
export const blocked = (x, z, r = 0.34) =>
  blocks.get(key(Math.floor(x / 25), Math.floor(z / 25)))?.some((p) => near(x, z, p, r)) || false
export const free = (x, z) =>
  x > -510 && x < 421 && z > -454 && z < 500 && !blocked(x, z) && !(z > 275 && inside(x, z, water))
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
    'Look for the rounded corner across Union Street from Dunning Hall.',
  ],
  [
    'Goodes Hall',
    -218,
    -177,
    -201,
    -209,
    'Head west along Union Street to the home of the Smith School of Business.',
  ],
  ['Victoria Hall', -226, 36, -261, 42, 'Cross to the residence side of campus, south of Tindall Field.'],
  ['Nixon Field', -28, 100, 5, 108, 'Visit the rugby field just south of Kingston Hall.'],
  ['Theological Hall', 127, 94, 129, 52, 'Find the stone towers overlooking the east end of Nixon Field.'],
  ['Summerhill', 213, 52, 213, 17, 'Walk across the lawn toward the historic house east of Grant Hall.'],
].map(([name, x, z, tx, tz, tip], id) => ({ name, x, z, tx, tz, tip, id }))
export const extra = [
  ['Queen’s Centre', -8, -319, 25, -326],
  ['Mitchell Hall', 72, -186, 78, -222],
  ['Tindall Field', -222, -15, -224, -66],
  ['Kingston Hall', 24, 87, 24, 52],
  ['Lake Ontario', -70, 393, -70, 480],
  ['Biosciences Complex', 367, -43, 339, -46],
].map(([name, x, z, tx, tz]) => ({ name, x, z, tx, tz }))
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
