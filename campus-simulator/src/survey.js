import * as T from 'three'
// A small map of how far every spot lies inside a street (0), a walk (1) or a yard (2), in metres.
// Distances stay straight when enlarged, so the ground shader can cut crisp edges from it at any zoom.
// The fourth channel holds the direction of the nearest walk, for its paving, and marks wide plazas.
const ZERO = 75,
  SCALE = 50,
  RIM = ZERO / SCALE,
  BLOCK = 8
export const STREET = 0,
  WALK = 1,
  YARD = 2
export function survey(size, n = 2048) {
  const data = new Uint8Array(n * n * 4),
    k = n / size
  const turnByte = (angle, wide) => (Math.round((((angle / Math.PI) % 1) + 1) * 128) % 128) + (wide ? 128 : 0)
  // Visit the texels of a box with a distance function. Keep the furthest inside, or carve it away.
  function stamp(x0, z0, x1, z1, channel, turn, carve, distance) {
    const from = (v) => Math.max(0, Math.floor((v + size / 2) * k)),
      to = (v) => Math.min(n - 1, Math.ceil((v + size / 2) * k))
    const i0 = from(x0),
      i1 = to(x1),
      j0 = from(z0),
      j1 = to(z1),
      point = (i) => (i + 0.5) / k - size / 2
    const reach = (BLOCK * 0.71) / k
    // Work in blocks: one look at the middle tells whether a whole block is far outside or deep inside.
    for (let J = j0; J <= j1; J += BLOCK)
      for (let I = i0; I <= i1; I += BLOCK) {
        const middle = distance(point(I + BLOCK / 2 - 0.5), point(J + BLOCK / 2 - 0.5), reach)
        if (middle < -RIM - reach) continue
        const deep = middle > (255 - ZERO) / SCALE + reach
        for (let j = J; j < J + BLOCK && j <= j1; j++)
          for (let i = I; i < I + BLOCK && i <= i1; i++) {
            const o = 4 * (j * n + i),
              d = deep ? middle : distance(point(i), point(j)),
              v = Math.max(0, Math.min(255, Math.round(ZERO + SCALE * (carve ? -d : d))))
            if (carve ? v < data[o + channel] : v > data[o + channel]) {
              data[o + channel] = v
              if (channel === WALK && !carve) data[o + 3] = turn
            }
          }
      }
  }
  // The rounded stroke that canvas paints for the same width and points.
  function line(channel, width, points) {
    const r = width / 2,
      m = r + RIM
    for (let i = 1; i < points.length; i++) {
      const [a, b] = points[i - 1],
        dx = points[i][0] - a,
        dz = points[i][1] - b,
        l = dx * dx + dz * dz || 1
      const box = [Math.min(a, a + dx) - m, Math.min(b, b + dz) - m, Math.max(a, a + dx) + m]
      stamp(
        ...box,
        Math.max(b, b + dz) + m,
        channel,
        turnByte(Math.atan2(dz, dx), width > 5),
        false,
        (x, z) => {
          const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / l))
          return r - Math.hypot(x - a - t * dx, z - b - t * dz)
        },
      )
    }
  }
  function ring(channel, p, angle = 0, carve = false) {
    const xs = p.map((q) => q[0]),
      zs = p.map((q) => q[1])
    const box = [Math.min(...xs) - RIM, Math.min(...zs) - RIM, Math.max(...xs) + RIM, Math.max(...zs) + RIM]
    // The look at a block's middle keeps only the sides that can be nearest anywhere in the block.
    const sides = p.map(([a, b], i) => {
      const [c, d] = p.at(i - 1)
      return [a, b, c - a, d - b, (c - a) ** 2 + (d - b) ** 2 || 1]
    })
    let few, sign
    const away = (x, z, [a, b, u, v, l]) => {
      const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / l))
      return (x - a - t * u) ** 2 + (z - b - t * v) ** 2
    }
    const within = (x, z) => {
      let hit = false
      for (const [a, b, u, v] of sides) if (b > z !== b + v > z && x < (u * (z - b)) / v + a) hit = !hit
      return hit ? 1 : -1
    }
    stamp(...box, channel, turnByte(angle, true), carve, (x, z, reach) => {
      let best = Infinity
      if (reach) {
        const all = sides.map((s) => away(x, z, s))
        best = Math.sqrt(Math.min(...all))
        few = sides.filter((_, i) => all[i] <= (best + 2 * reach) ** 2)
        sign = best > reach ? within(x, z) : 0
        return best * (sign || within(x, z))
      }
      for (const s of few) best = Math.min(best, away(x, z, s))
      return Math.sqrt(best) * (sign || within(x, z))
    })
  }
  // Metres inside the given kind of ground, from -1.5 up to 3.6.
  function at(x, z, channel) {
    const u = Math.max(0, Math.min(n - 1.001, (x + size / 2) * k - 0.5)),
      v = Math.max(0, Math.min(n - 1.001, (z + size / 2) * k - 0.5))
    const i = Math.floor(u),
      j = Math.floor(v),
      a = u - i,
      b = v - j,
      o = 4 * (j * n + i) + channel,
      s = o + 4 * n
    const value = (data[o] * (1 - a) + data[o + 4] * a) * (1 - b) + (data[s] * (1 - a) + data[s + 4] * a) * b
    return (value - ZERO) / SCALE
  }
  const cell = (v) => Math.max(0, Math.min(n - 1, Math.floor((v + size / 2) * k)))
  const heading = (x, z) => ((data[4 * (cell(z) * n + cell(x)) + 3] % 128) / 128) * Math.PI
  // Whether a spot is bare soil or lawn right beside something paved.
  const verge = (x, z) => {
    const o = 4 * (cell(z) * n + cell(x)),
      d = (Math.max(data[o] - 0.4 * SCALE, data[o + 1], data[o + 2]) - ZERO) / SCALE
    return d < -0.25 && d > -1.4
  }
  function texture() {
    const t = new T.DataTexture(data, n, n)
    t.magFilter = T.LinearFilter
    t.minFilter = T.LinearMipmapLinearFilter
    t.generateMipmaps = true
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }
  return { size, n, line, ring, at, heading, verge, texture }
}
export const surveyGlsl = `
uniform sampler2D survey; uniform vec2 surveySize;
vec4 surveyAt(vec2 p){ return (texture2D(survey,p/surveySize.x+.5)*255.-${ZERO}.)/${SCALE}.; }
`
