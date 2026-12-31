import { walkways } from './walkways.js'
import { segmentDistance } from './map.js'
// People and cars on one campus see each other through the street network they share.
const streets = new Map()
export function streetLife(paths) {
  if (!streets.has(paths)) streets.set(paths, { cars: [], walkers: [], count: 0 })
  return streets.get(paths)
}
export const RANGE = 210
const CROWD = 300,
  AHEAD = 1.6,
  TURN = 3.4,
  BUCKETS = 2048
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI))

// plan: { extras, zebras, benches: [x, z, heading], places, spots: how many standing groups,
// closed: (x, z) => whether routes avoid this ground until reopen() }
export function crowd(paths, open, rnd, { extras, zebras, benches, places, spots, closed }) {
  const { nodes, edges, roadAt } = walkways(paths, extras, zebras, open)
  const street = streetLife(paths)
  const usable = nodes.flatMap((n, i) => (n.group >= 0 ? [i] : []))
  const quiet = usable.filter((n) => nodes[n].out.every((e) => !edges[e][4]))
  const pick = (list) => list[Math.floor(rnd() * list.length)]
  const far = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
  const across = (e, n) => (edges[e][0] === n ? edges[e][1] : edges[e][0])

  let shut = edges.map(([a, b, length]) => {
    if (!closed) return false
    for (let i = 0, n = Math.ceil(length); i <= n; i++)
      if (
        closed(
          nodes[a].x + ((nodes[b].x - nodes[a].x) * i) / n,
          nodes[a].z + ((nodes[b].z - nodes[a].z) * i) / n,
        )
      )
        return true
    return false
  })

  // Each destination owns a table with the next edge to take from every node around it.
  const goals = []
  function goal(node) {
    if (!goals.some((g) => far(nodes[g.node], nodes[node]) < 6)) goals.push({ node, table: null })
  }
  const closestTo = (p) => quiet.reduce((a, b) => (far(nodes[b], p) < far(nodes[a], p) ? b : a))
  for (const p of places) {
    const closest = closestTo(p)
    if (far(nodes[closest], p) < 35) goal(closest)
  }
  for (const [x, z, a, b] of extras)
    for (const p of [
      { x, z },
      { x: a, z: b },
    ])
      goal(closestTo(p))
  const popular = goals.slice()
  for (let i = 0; i < usable.length / 40; i++) goal(pick(quiet))
  function route(g) {
    if (g.table) return g.table
    g.table = new Int16Array(nodes.length).fill(-1)
    const cost = new Float32Array(nodes.length).fill(Infinity),
      queue = [[g.node]]
    cost[g.node] = 0
    for (let d = 0; d < queue.length; d++)
      for (const n of queue[d] || []) {
        if (Math.floor(cost[n]) !== d) continue
        for (const e of nodes[n].out) {
          if (shut[e]) continue
          const m = across(e, n),
            c = cost[n] + edges[e][2] * [1, 0.7, 3][edges[e][4]]
          if (c >= cost[m] || c > 420) continue
          cost[m] = c
          g.table[m] = e
          ;(queue[Math.floor(c)] ??= []).push(m)
        }
      }
    return g.table
  }

  const people = []
  function person(kind, group) {
    const p = {
      kind,
      group,
      on: false,
      x: 0,
      z: 0,
      heading: 0,
      v: 0,
      shift: 0,
      stuck: 0,
      ghost: 0,
      tight: 0,
      slide: 1,
      road: 0,
      pace: 1.05 + rnd() * 0.6,
      phase: rnd(),
      rate: 0,
      size: 0.9 + rnd() * 0.15,
      phone: false,
      chat: false,
      jog: false,
      homeX: 0,
      homeZ: 0,
      face: 0,
      side: 0,
      back: 0,
    }
    people.push(p)
    return p
  }
  const groups = []
  for (let total = 0; total < CROWD; ) {
    const r = rnd(),
      size = r < 0.68 ? 1 : r < 0.92 ? 2 : 3
    const g = {
      on: false,
      members: [],
      lane: 0,
      from: 0,
      next: 0,
      edge: 0,
      goal: null,
      stopAt: 0,
      wait: 0,
      kerb: 0,
      corner: false,
    }
    for (let i = 0; i < size; i++) {
      const p = person('walk', g)
      // Pairs stay side by side; a third friend trails between them.
      p.side = [0, -0.78, -0.39][i]
      p.back = [0, 0.05, 0.85][i]
      g.members.push(p)
    }
    const lead = g.members[0]
    if (size === 1) {
      lead.jog = rnd() < 0.06
      lead.phone = !lead.jog && rnd() < 0.12
      if (lead.jog) lead.pace = 2.7 + rnd() * 0.5
      if (lead.phone) lead.pace *= 0.8
    } else lead.pace = 1 + rnd() * 0.3
    groups.push(g)
    total += size
  }

  // Chatting circles and phone breaks stand clear of the walking lanes.
  const standing = []
  const busyNodes = quiet.filter((n) => places.some((p) => far(nodes[n], p) < 45))
  for (let i = 0, tries = 0; i < spots && tries < spots * 30; tries++) {
    const n = nodes[pick(i % 2 && busyNodes.length ? busyNodes : quiet)],
      e = edges[n.out[0]],
      q = nodes[e[0]] === n ? nodes[e[1]] : nodes[e[0]],
      s = ((rnd() < 0.5 ? -1 : 1) * (e[3] + 1.6 + rnd())) / e[2],
      x = n.x - (q.z - n.z) * s,
      z = n.z + (q.x - n.x) * s
    const spot = { x, z }
    if (
      places.some((p) => far(p, spot) < 5) ||
      standing.some((p) => Math.hypot(p.homeX - x, p.homeZ - z) < 9) ||
      [0, 1, 2, 3, 4, 5, 6, 7].some((a) => {
        const u = x + 1.2 * Math.sin(a * 0.785),
          v = z + 1.2 * Math.cos(a * 0.785)
        return !open(u, v) || roadAt(u, v)
      }) ||
      edges.some(
        ([a, b, , half]) =>
          segmentDistance(x, z, [nodes[a].x, nodes[a].z], [nodes[b].x, nodes[b].z]) < half + 0.9,
      )
    )
      continue
    const size = [2, 1, 2, 3, 1, 2, 4][i++ % 7],
      turn = rnd() * 6.28,
      rank = rnd()
    for (let j = 0; j < size; j++) {
      const p = person('stand', null),
        a = turn + (j * 6.283) / size,
        r = size === 1 ? 0 : 0.42 + size * 0.09
      p.homeX = p.x = x + Math.sin(a) * r
      p.homeZ = p.z = z + Math.cos(a) * r
      p.face = p.heading = size === 1 ? Math.atan2(n.x - x, n.z - z) : wrap(a + Math.PI)
      p.phone = size === 1 && rnd() < 0.8
      p.chat = size > 1
      p.rank = rank
      standing.push(p)
    }
  }
  for (const [x, z, heading] of benches)
    for (const side of rnd() < 0.45 ? [-0.55, 0.55] : [rnd() < 0.5 ? -0.4 : 0.4]) {
      const p = person('sit', null)
      p.x = p.homeX = x
      p.z = p.homeZ = z + side
      p.heading = p.face = heading
      p.phone = rnd() < 0.45
      p.rank = rnd() * 0.9
      standing.push(p)
    }

  const head = new Int16Array(BUCKETS),
    link = new Int16Array(people.length)
  const bucket = (i, j) => (Math.imul(i, 73856093) ^ Math.imul(j, 19349663)) & (BUCKETS - 1)
  let px = Infinity,
    pz = Infinity,
    countX = Infinity,
    countZ = Infinity,
    room = 0,
    out = 0,
    turn = false

  // Later walks may use the closed ground. Whoever is on the way keeps the old table.
  function reopen() {
    shut = []
    const fresh = new Map(goals.map((g) => [g, { node: g.node, table: null }]))
    for (const list of [goals, popular]) list.forEach((g, i) => (list[i] = fresh.get(g)))
  }
  function pickGoal(g) {
    const n = nodes[g.next]
    for (let i = 0; i < 24; i++) {
      const c = pick(i % 3 ? popular : goals),
        d = far(nodes[c.node], n)
      if (nodes[c.node].group !== n.group || d > 240 || d < (i < 16 ? 35 : 8)) continue
      if (route(c)[g.next] < 0) continue
      g.goal = c
      g.stopAt = rnd() * 9
      return true
    }
    g.goal = null
    g.wait = 4
    return false
  }
  function place(g, min, max, tries) {
    for (; tries--; ) {
      const n = pick(usable),
        d = Math.hypot(nodes[n].x - px, nodes[n].z - pz)
      if (d < min || d > max) continue
      g.next = n
      if (!pickGoal(g)) continue
      g.from = n
      g.edge = g.goal.table[n]
      const e = edges[g.edge]
      if (e[4]) continue
      g.next = across(g.edge, n)
      const a = nodes[n],
        dx = (nodes[g.next].x - a.x) / e[2],
        dz = (nodes[g.next].z - a.z) / e[2]
      g.lane = g.members.length > 1 ? 0.45 : 0.3 + rnd() * 0.6
      g.wait = g.kerb = 0
      g.corner = false
      const lane = g.lane * e[3]
      for (const p of g.members) {
        p.x = a.x - dz * (lane + p.side) - dx * p.back
        p.z = a.z + dx * (lane + p.side) - dz * p.back
        if (!open(p.x, p.z)) {
          p.x = a.x
          p.z = a.z
        }
        p.heading = Math.atan2(dx, dz)
        p.v = p.rate = p.pace
        p.shift = p.stuck = p.ghost = p.tight = p.road = 0
        p.on = true
      }
      g.on = true
      out += g.members.length
      return
    }
  }

  // Steer toward (ax, az), giving way to whoever is in front, then move at most one step.
  let aimX, aimZ, push, pushX, pushZ, shift, brake
  function meet(p, x, z, reach, body) {
    const dx = x - p.x,
      dz = z - p.z,
      d = Math.hypot(dx, dz)
    if (d > reach) return
    if (d < body) {
      const f = ((body - d) / body) * push
      pushX -= d > 0.01 ? (dx / d) * f : f
      pushZ -= d > 0.01 ? (dz / d) * f : 0
    }
    const along = dx * aimX + dz * aimZ,
      side = -dx * aimZ + dz * aimX,
      width = body + 0.25
    if (along < 0 || Math.abs(side) > width) return
    shift += (side > 0.06 ? -1 : 1) * (1.15 - Math.abs(side) / width) * (1 - along / (reach + 0.4)) * 1.5
    if (Math.abs(side) < body * 0.75) brake = Math.min(brake, clamp((along - body * 0.8) / 0.8, 0.12, 1))
  }
  function steer(p, ax, az, speed, dt, face, backX, backZ) {
    aimX = ax - p.x
    aimZ = az - p.z
    const d = Math.hypot(aimX, aimZ) || 1
    aimX /= d
    aimZ /= d
    pushX = pushZ = shift = 0
    brake = 1
    push = 1.5
    p.tight -= dt
    if (p.ghost > 0) p.ghost -= dt
    else {
      const i = Math.floor(p.x / 2.4),
        j = Math.floor(p.z / 2.4)
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++)
          for (let k = head[bucket(i + u, j + v)]; k >= 0; k = link[k]) {
            const o = people[k]
            if (o === p) continue
            if (o.group && o.group === p.group) {
              const e = Math.hypot(o.x - p.x, o.z - p.z)
              if (e < 0.5 && e > 0.01) {
                pushX -= ((o.x - p.x) / e) * (0.5 - e) * 2
                pushZ -= ((o.z - p.z) / e) * (0.5 - e) * 2
              }
            } else meet(p, o.x, o.z, 2.3, p.kind === 'stand' ? 0.42 : 0.6)
          }
    }
    push = 3.4
    meet(p, px, pz, 2.9, 0.95)
    if (p.road && speed) yieldToCars(p)
    p.shift += (clamp(shift, -1.2, 1.2) - p.shift) * Math.min(1, dt * 6)
    const wanted = speed ? Math.atan2(aimX - aimZ * p.shift, aimZ + aimX * p.shift) : (face ?? p.heading),
      off = wrap(wanted - p.heading),
      turn = clamp(off * 6, -TURN, TURN) * dt
    p.heading = wrap(p.heading + (Math.abs(turn) > Math.abs(off) ? off : turn))
    const target = speed * brake * clamp(1.25 * Math.cos(off), 0.08, 1)
    p.v += clamp(target - p.v, -5 * dt, 3 * dt)
    const force = Math.hypot(pushX, pushZ),
      limit = force > 1.8 ? 1.8 / force : 1
    const mx = (Math.sin(p.heading) * p.v + pushX * limit) * dt,
      mz = (Math.cos(p.heading) * p.v + pushZ * limit) * dt
    const x = p.x,
      z = p.z
    if (!(mx || mz) || open(x + mx, z + mz)) {
      p.x += mx
      p.z += mz
    } else {
      // Feel along the obstacle, starting on the side nearer the clear middle of the path.
      const u = backX - x,
        v = backZ - z,
        s = 1.1 * dt
      if (!(p.tight > 0)) p.slide = aimX * v - aimZ * u > 0 ? 1 : -1
      let found = false
      for (let a = 0.7; a < 2.4 && !found; a += 0.7) {
        const c = Math.cos(a) * s,
          n = Math.sin(a) * s * p.slide
        found = open(x + aimX * c - aimZ * n, z + aimZ * c + aimX * n)
        if (!found) continue
        p.x += aimX * c - aimZ * n
        p.z += aimZ * c + aimX * n
      }
      if (!found) p.slide *= -1
      if (!found && !open(x, z)) {
        const l = Math.hypot(u, v) || 1
        p.x += (u / l) * s
        p.z += (v / l) * s
      }
      p.v *= 0.8
      p.tight = 1.5
    }
    const moved = Math.hypot(p.x - x, p.z - z)
    // Shuffling sideways in front of somebody is not progress.
    const gained = (p.x - x) * aimX + (p.z - z) * aimZ
    p.stuck = speed > 0.3 && gained < speed * dt * 0.2 ? p.stuck + dt : Math.max(0, p.stuck - 2 * dt)
    animate(p, moved + 0.16 * Math.abs(turn), dt)
  }
  function animate(p, travel, dt) {
    p.rate += (travel / dt - p.rate) * Math.min(1, dt * 9)
    p.phase = (p.phase + travel / cycle(p)) % 1
  }
  // A walker keeps moving out of a car's lane, but never steps into the side of one.
  function yieldToCars(p) {
    const fx = Math.sin(p.heading),
      fz = Math.cos(p.heading)
    for (const c of street.cars) {
      if (!c.on) continue
      const dx = p.x - c.x,
        dz = p.z - c.z
      if (dx * dx + dz * dz > 144) continue
      const side = -dx * c.dz + dz * c.dx,
        next = side + 1.1 * (-fx * c.dz + fz * c.dx),
        along = dx * c.dx + dz * c.dz,
        reach = 3 + c.speed * 0.9
      const end = along > 0 ? 1 : -1
      if (Math.abs(side) < 1.35 && Math.abs(along) < 2.9) {
        pushX += c.dx * end * 1.6
        pushZ += c.dz * end * 1.6
      }
      if (Math.abs(side) < 1.35 || Math.abs(next) > 1.4 || along < -3 || along > reach) continue
      if (c.speed > 0.2) brake = 0
      else {
        // It has stopped across the way, so go round the nearer end.
        aimX = c.dx * end
        aimZ = c.dz * end
        shift = 0
        brake = Math.min(brake, 0.5)
      }
    }
  }
  // Patience shortens the gap people accept, never below a car's stopping distance.
  function gapInTraffic(g) {
    const a = nodes[g.next],
      e = g.goal.table[g.next],
      b = nodes[across(e, g.next)]
    const dx = (b.x - a.x) / edges[e][2],
      dz = (b.z - a.z) / edges[e][2],
      x = a.x + dx * 4,
      z = a.z + dz * 4
    for (const c of street.cars) {
      if (!c.on) continue
      const along = (x - c.x) * c.dx + (z - c.z) * c.dz,
        side = -(x - c.x) * c.dz + (z - c.z) * c.dx
      if (Math.abs(side) > 9 || along < -3 || along > Math.max(9, 22 - g.kerb)) continue
      if (c.speed > 0.3 || (along < 4 && g.kerb < 12)) return false
      // Let a driver through who has already waited for a stream of people.
      if (c.held > 5 && g.kerb < 12) return false
    }
    return true
  }

  function lead(g, dt) {
    const p = g.members[0]
    let speed = p.pace
    if (g.wait > 0) {
      g.wait -= dt
      if (g.wait <= 0) {
        if (!pickGoal(g)) g.wait = 4
        else {
          // Set off from wherever the last walk ended.
          const back = across(g.edge, g.next)
          if (g.goal.table[g.next] !== g.edge) g.from = back
          else {
            g.from = g.next
            g.next = back
          }
          g.lane = g.members.length > 1 ? 0.45 : 0.3 + rnd() * 0.6
        }
      }
    }
    let a = nodes[g.from],
      b = nodes[g.next],
      e = edges[g.edge],
      dx = (b.x - a.x) / e[2],
      dz = (b.z - a.z) / e[2],
      t = (p.x - a.x) * dx + (p.z - a.z) * dz
    if (g.wait > 0 || !g.goal) speed = 0
    else if (g.next === g.goal.node && t > e[2] - g.stopAt - 0.5) {
      if (!e[4] || t > e[2] - 0.5) {
        g.wait = 2 + rnd() * 9
        speed = 0
      }
    } else if ((t > e[2] - 0.6 || g.corner) && g.next !== g.goal.node) {
      const next = g.goal.table[g.next]
      if (edges[next][4] && !e[4] && !gapInTraffic(g)) {
        speed = 0
        g.kerb += dt
      } else {
        g.kerb = 0
        g.edge = next
        g.from = g.next
        g.next = across(next, g.from)
        a = nodes[g.from]
        b = nodes[g.next]
        e = edges[next]
        dx = (b.x - a.x) / e[2]
        dz = (b.z - a.z) / e[2]
        t = (p.x - a.x) * dx + (p.z - a.z) * dz
      }
    }
    const reach = t + AHEAD,
      onward = reach > e[2] && g.goal && g.next !== g.goal.node ? g.goal.table[g.next] : -1
    let ax = a.x + dx * reach,
      az = a.z + dz * reach,
      ux = dx,
      uz = dz,
      half = e[3]
    if (onward >= 0) {
      const c = nodes[across(onward, g.next)],
        l = edges[onward][2],
        s = Math.min(l, reach - e[2])
      ux = (c.x - b.x) / l
      uz = (c.z - b.z) / l
      ax = b.x + ux * s
      az = b.z + uz * s
      half = Math.min(half, edges[onward][3])
    }
    const lane = p.tight > 0 ? 0 : clamp(half * g.lane + p.shift * 0.5, -half - 0.3, half + 0.3),
      m = clamp(t, 0, e[2])
    p.road = e[4] ? 2 : Math.max(0, p.road - dt)
    ax -= uz * lane
    az += ux * lane
    // On a sharp bend the aim lies behind the corner, so cut across to it.
    g.corner = onward >= 0 && Math.hypot(ax - p.x, az - p.z) < 0.9
    steer(p, ax, az, speed, dt, undefined, a.x + dx * m, a.z + dz * m)
    if (p.stuck > 3) {
      // Try another way round, then squeeze past.
      p.stuck = 0
      p.ghost = 2.5
      const next = g.next
      g.next = g.from
      g.from = next
      pickGoal(g)
    }
  }
  function follow(g, p, dt) {
    const l = g.members[0],
      s = Math.sin(l.heading),
      c = Math.cos(l.heading)
    let x = l.x - c * p.side - s * p.back,
      z = l.z + s * p.side - c * p.back
    const a = nodes[g.from],
      b = nodes[g.next],
      e = edges[g.edge],
      dx = (b.x - a.x) / e[2],
      dz = (b.z - a.z) / e[2],
      t = clamp((p.x - a.x) * dx + (p.z - a.z) * dz, 0, e[2])
    if (p.tight > 0) {
      // Obstacle beside the path: fall in behind on the centre line.
      x = a.x + dx * t
      z = a.z + dz * t
    } else if (!open(x, z)) {
      const back = 0.8 + p.back * 0.7
      x = l.x - s * back
      z = l.z - c * back
    }
    const along = (x - p.x) * s + (z - p.z) * c,
      d = Math.hypot(x - p.x, z - p.z)
    const still = l.v < 0.25 && d < 0.45
    const speed = still ? 0 : clamp(l.v + along * 1.3 + (l.v < 0.25 ? d * 0.8 : 0), 0.12, l.pace * 1.6)
    p.road = l.road
    const forward = l.v < 0.25 ? 0 : 1.3
    steer(
      p,
      x + s * forward,
      z + c * forward,
      speed,
      dt,
      Math.atan2(l.x - p.x, l.z - p.z),
      a.x + dx * t,
      a.z + dz * t,
    )
    if (p.stuck > 3) {
      p.stuck = 0
      p.ghost = 2.5
    }
  }
  function stand(p, dt) {
    const d = Math.hypot(p.homeX - p.x, p.homeZ - p.z),
      crowded = Math.hypot(px - p.homeX, pz - p.homeZ) < 1.15
    if (d < 0.12 || crowded) steer(p, p.homeX, p.homeZ, 0, dt, crowded ? undefined : p.face, p.homeX, p.homeZ)
    else steer(p, p.homeX, p.homeZ, Math.min(0.7, 0.15 + d), dt, undefined, p.homeX, p.homeZ)
  }

  function step(dt) {
    head.fill(-1)
    for (let i = 0; i < people.length; i++) {
      const p = people[i]
      if (!p.on || p.kind === 'sit') continue
      const b = bucket(Math.floor(p.x / 2.4), Math.floor(p.z / 2.4))
      link[i] = head[b]
      head[b] = i
    }
    turn = !turn
    for (let j = 0; j < groups.length; j++) {
      const g = groups[j],
        p = g.members[0]
      if (!g.on) continue
      // Far away, half the people take a double step on alternate frames.
      const distant = (p.x - px) ** 2 + (p.z - pz) ** 2 > 90 * 90
      if (distant && j % 2 === Number(turn)) continue
      const time = distant ? dt * 2 : dt
      lead(g, time)
      for (let i = 1; i < g.members.length; i++) follow(g, g.members[i], time)
    }
    for (const p of standing) if (p.on && p.kind === 'stand') stand(p, dt)
  }
  function update(dt, x, z, busy) {
    const moved = !(Math.hypot(x - px, z - pz) < 40)
    px = x
    pz = z
    if (moved || Math.hypot(x - countX, z - countZ) > 15) {
      countX = x
      countZ = z
      room = 0
      for (const n of usable) if (Math.hypot(nodes[n].x - x, nodes[n].z - z) < RANGE) room++
    }
    const want = Math.min(CROWD, room * 0.5) * busy
    let arrivals = moved ? Infinity : 3
    for (const g of groups) {
      if (g.on) {
        const p = g.members[0],
          d = Math.hypot(p.x - x, p.z - z)
        if (moved || d > RANGE + 12 || (out > want && d > 150)) {
          g.on = false
          for (const m of g.members) m.on = false
          out -= g.members.length
        }
      }
    }
    // Newcomers walk in from the haze at the edge of view.
    for (const g of groups)
      if (!g.on && arrivals > 0 && out + g.members.length <= want) {
        arrivals--
        place(g, moved ? 5 : 170, moved ? RANGE : RANGE + 8, moved ? 200 : 25)
      }
    for (const p of standing) if (moved || Math.hypot(p.x - x, p.z - z) > 150) p.on = p.rank < busy
    const n = Math.ceil(dt / 0.05)
    for (let i = 0; i < n; i++) step(dt / n)
    street.count = 0
    for (const g of groups)
      if (g.on && g.members[0].road) for (const p of g.members) street.walkers[street.count++] = p
  }
  return { people, groups, update, reopen }
}
// Metres covered by two steps. The renderer plants each foot using the same figure.
export function stride(p) {
  return clamp(0.13 + 0.12 * p.rate, 0.13, p.jog ? 0.36 : 0.3)
}
export function stance(p) {
  return p.jog && p.rate > 1.9 ? 0.32 : 0.5
}
const cycle = (p) => ((2 * stride(p)) / stance(p)) * p.size
