// Joins the drawn footpaths into one graph. Each edge runs [a, b, length, half width, street],
// where street is 0 on foot-only ground, 1 on a painted crosswalk and 2 on a bare road.
const JOIN = 1.2
const cell = (x, z) => Math.floor(x / 20) * 4096 + Math.floor(z / 20)
function put(grid, k, v) {
  if (grid.has(k)) grid.get(k).push(v)
  else grid.set(k, [v])
}
export function walkways(paths, extras, zebras, canWalk) {
  const segments = [],
    streets = new Map(),
    near = new Map()
  const cells = ([x, z], [a, b], r, fn) => {
    const seen = new Set(),
      n = Math.ceil(Math.hypot(a - x, b - z) / 5) + 1
    for (let i = 0; i <= n; i++)
      for (const u of [-r, r])
        for (const v of [-r, r]) seen.add(cell(x + ((a - x) * i) / n + u, z + ((b - z) * i) / n + v))
    seen.forEach(fn)
  }
  for (const [width, line] of paths)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i],
        length = Math.hypot(a - x, b - z)
      if (length < 0.05) continue
      const s = {
        x,
        z,
        dx: (a - x) / length,
        dz: (b - z) / length,
        length,
        half: width / 2,
        cuts: [0, length],
      }
      if (width <= 5) segments.push(s)
      else cells([x, z], [a, b], width / 2 + 1, (k) => put(streets, k, s))
    }
  for (const list of [extras, zebras])
    for (const [x, z, a, b] of list) {
      const length = Math.hypot(a - x, b - z)
      segments.push({
        x,
        z,
        dx: (a - x) / length,
        dz: (b - z) / length,
        length,
        half: 1.7,
        cuts: [0, length],
        zebra: list === zebras,
      })
    }
  const roadAt = (x, z) =>
    streets.get(cell(x, z))?.find((s) => {
      const t = Math.max(0, Math.min(s.length, (x - s.x) * s.dx + (z - s.z) * s.dz))
      return Math.hypot(x - s.x - t * s.dx, z - s.z - t * s.dz) < s.half
    })
  // Cut at every crossing, and wherever an end stops just short of another path.
  segments.forEach((s, i) => {
    cells([s.x, s.z], [s.x + s.dx * s.length, s.z + s.dz * s.length], JOIN, (k) => {
      for (const o of near.get(k) || []) {
        const cross = s.dx * o.dz - s.dz * o.dx,
          ex = o.x - s.x,
          ez = o.z - s.z
        if (Math.abs(cross) > 0.1) {
          const t = (ex * o.dz - ez * o.dx) / cross,
            u = (ex * s.dz - ez * s.dx) / cross
          if (t > -JOIN && t < s.length + JOIN && u > -JOIN && u < o.length + JOIN) {
            s.cuts.push(Math.max(0, Math.min(s.length, t)))
            o.cuts.push(Math.max(0, Math.min(o.length, u)))
          }
        } else
          for (const [p, q] of [
            [s, o],
            [o, s],
          ])
            for (const e of [0, q.length]) {
              const x = q.x + q.dx * e - p.x,
                z = q.z + q.dz * e - p.z,
                t = x * p.dx + z * p.dz
              if (t > 0 && t < p.length && Math.abs(x * p.dz - z * p.dx) < JOIN) p.cuts.push(t)
            }
      }
      put(near, k, s)
    })
  })
  const nodes = [],
    edges = [],
    corner = new Map(),
    known = new Set()
  function node(x, z) {
    const i = Math.floor(x / JOIN),
      j = Math.floor(z / JOIN)
    for (let u = -1; u <= 1; u++)
      for (let v = -1; v <= 1; v++)
        for (const n of corner.get((i + u) * 4096 + j + v) || [])
          if (Math.hypot(nodes[n].x - x, nodes[n].z - z) < JOIN) return n
    put(corner, i * 4096 + j, nodes.length)
    return nodes.push({ x, z, out: [] }) - 1
  }
  for (const s of segments) {
    const road = (t) => roadAt(s.x + s.dx * t, s.z + s.dz * t)
    let last = !!road(0)
    for (let t = 0.4; t < s.length; t += 0.4)
      if (!!road(t) !== last) {
        last = !last
        s.cuts.push(t - 0.2)
      }
    s.cuts.sort((a, b) => a - b)
    for (let i = 1; i < s.cuts.length; i++) {
      const from = s.cuts[i - 1],
        span = s.cuts[i] - from,
        n = Math.ceil(span / 7)
      for (let j = 0; j < n; j++) {
        const t = from + (span * j) / n,
          e = from + (span * (j + 1)) / n
        const a = node(s.x + s.dx * t, s.z + s.dz * t),
          b = node(s.x + s.dx * e, s.z + s.dz * e),
          id = Math.min(a, b) * 65536 + Math.max(a, b)
        if (a === b || known.has(id)) continue
        const { x, z } = nodes[a],
          dx = nodes[b].x - x,
          dz = nodes[b].z - z,
          length = Math.hypot(dx, dz),
          steps = Math.ceil(length / 0.5)
        const under = roadAt(x + dx / 2, z + dz / 2)
        // A path mapped along the carriageway is not a place to stroll.
        if (under && Math.abs(under.dx * dx + under.dz * dz) > 0.75 * length) continue
        let clear = true,
          half = s.half - 0.45
        for (let k = 0; k <= steps && clear; k++) {
          const u = x + (dx * k) / steps,
            v = z + (dz * k) / steps
          clear = canWalk(u, v)
          while (
            k % 3 === 0 &&
            half > 0.2 &&
            !(
              canWalk(u - (dz / length) * half, v + (dx / length) * half) &&
              canWalk(u + (dz / length) * half, v - (dx / length) * half)
            )
          )
            half -= 0.3
        }
        if (!clear) continue
        known.add(id)
        edges.push([a, b, length, Math.max(0.1, half), under ? (s.zebra ? 1 : 2) : 0])
      }
    }
  }
  edges.forEach(([a, b], e) => {
    nodes[a].out.push(e)
    nodes[b].out.push(e)
  })
  // Leave out isolated scraps too short for a walk.
  let group = 0
  for (const first of nodes) {
    if (first.group !== undefined) continue
    const members = [first]
    first.group = group
    for (const at of members)
      for (const e of at.out)
        for (const i of [edges[e][0], edges[e][1]])
          if (nodes[i].group === undefined) {
            nodes[i].group = group
            members.push(nodes[i])
          }
    if (members.length < 30) for (const n of members) n.group = -1
    else group++
  }
  return { nodes, edges, roadAt }
}
