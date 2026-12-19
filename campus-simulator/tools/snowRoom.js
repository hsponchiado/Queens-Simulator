import { ground } from '../src/map.js'
import { insideArena, coverAt, LANDING_SPEED, SPEED, CROUCH_DROP, EYE } from '../src/snowRules.js'

export function snowRoom(slots, send) {
  const players = new Map()
  let records = new WeakMap(),
    shots = [],
    timer
  let phase = 'waiting',
    deadline = 0,
    remaining = 180,
    winners = []

  function broadcast(message) {
    for (const peer of slots.values()) if (peer.state?.west === false) send(peer, message)
  }

  function state() {
    return {
      snow: 'state',
      phase,
      remaining,
      winners,
      players: Array.from(players, ([id, { score, ammo }]) => ({ id, score, ammo })),
    }
  }

  function reset(now) {
    shots = []
    winners = []
    phase = players.size >= 2 ? 'playing' : 'waiting'
    remaining = 180
    deadline = now + 180000
    records = new WeakMap()
    for (const [id, p] of players) {
      p.score = 0
      p.ammo = 5
      records.set(slots.get(id), p)
    }
  }

  function leave(id) {
    if (!players.delete(id)) return
    shots = shots.filter((s) => s.id !== id)
    winners = winners.filter((winner) => winner !== id)
    if (!players.size || (phase === 'playing' && players.size < 2)) reset(performance.now())
    if (!players.size) {
      clearInterval(timer)
      timer = undefined
    }
    broadcast(state())
  }

  function eligible(pos) {
    return pos && !pos.west && !pos.bike && insideArena(pos.x, pos.z) && !coverAt(pos.x, pos.z, 0.25)
  }

  function move(id, prev, joined) {
    const ws = slots.get(id),
      pos = ws.state,
      p = players.get(id)
    if (p) {
      if (!eligible(pos)) return leave(id)
      // Allow a short burst for network jitter while enforcing running speed over time.
      const now = performance.now()
      const dx = pos.x - prev.x,
        dz = pos.z - prev.z,
        distance = Math.hypot(dx, dz)
      const boosted = pos.lift || prev.lift || (pos.run && pos.crouch) || (prev.run && prev.crouch)
      const limit = boosted ? LANDING_SPEED + 0.8 : 9
      p.distance = Math.min(3, p.distance + ((now - p.moved) * limit) / 1000) - distance
      p.moved = now
      if (p.distance < 0) return leave(id)
      // Check the path between packets, leaving room to round a corner between updates.
      const steps = Math.ceil(distance / 0.1)
      for (let i = 1; i < steps; i++) {
        if (coverAt(prev.x + (dx * i) / steps, prev.z + (dz * i) / steps)) return leave(id)
      }
    }
    if (joined && !pos.west && players.size) send(ws, state())
  }

  function action(id, { snow, dx, dy, dz }) {
    const ws = slots.get(id),
      pos = ws.state,
      p = players.get(id),
      now = performance.now()
    if (snow === 'leave') return leave(id)
    if (!eligible(pos)) return
    if (snow === 'join') {
      if (p) return
      // Rejoining a live round cannot refill ammo or bypass cooldowns.
      const record = records.get(ws) ?? { score: 0, ammo: 5, reload: 0, fire: 0 }
      records.set(ws, record)
      players.set(id, Object.assign(record, { moved: now, distance: 3 }))
      if (!timer) timer = setInterval(tick, 33).unref()
      if (phase === 'waiting' && players.size >= 2) reset(now)
    } else {
      if (!p || phase === 'finished' || (phase === 'playing' && now >= deadline)) return
      if (snow === 'reload') {
        if (pos.lift || p.ammo >= 5 || now < p.reload) return
        p.reload = now + 500
        p.ammo++
      } else if (snow === 'throw') {
        if (!p.ammo || now < p.fire || ![dx, dy, dz].every(Number.isFinite)) return
        const length = Math.hypot(dx, dy, dz)
        if (Math.abs(length - 1) > 0.01) return
        p.fire = now + 350
        p.ammo--
        const { x, z, lift } = pos
        const shot = {
          snow: 'shot',
          id,
          x,
          y: ground(x, z) + lift + EYE - (pos.crouch ?? 0) * CROUCH_DROP,
          z,
          vx: (SPEED * dx) / length,
          vy: (SPEED * dy) / length,
          vz: (SPEED * dz) / length,
        }
        broadcast(shot)
        shots.push({ ...shot, time: now, expires: now + 1500 })
      } else return
    }
    broadcast(state())
  }

  function advance(s, now) {
    // Substep to keep each sample within a player's hit radius, even after a delayed tick.
    while (s.time < now) {
      const next = Math.min(now, s.time + 2, s.expires),
        dt = (next - s.time) / 1000
      s.time = next
      s.x += s.vx * dt
      s.z += s.vz * dt
      s.y += s.vy * dt
      const { x, y, z, id } = s
      if (next < s.expires && insideArena(x, z) && y > ground(x, z) + coverAt(x, z, 0.08)) {
        let target = 0
        for (const other of players.keys()) {
          if (other === id) continue
          const pos = slots.get(other).state
          if (Math.hypot(x - pos.x, z - pos.z) > 0.53) continue
          const height = y - ground(pos.x, pos.z) - pos.lift
          if (height >= -0.1 && height <= 1.95 - (pos.crouch ?? 0) * CROUCH_DROP) {
            target = other
            break
          }
        }
        if (!target) continue
        players.get(id).score++
        broadcast({ snow: 'impact', id, x, y, z, target })
        broadcast(state())
      } else broadcast({ snow: 'impact', id, x, y, z, target: 0 })
      return false
    }
    return true
  }

  function tick() {
    const now = performance.now()
    shots = shots.filter((s) => advance(s, phase === 'playing' ? Math.min(now, deadline) : now))
    if (phase === 'waiting') return
    const seconds = Math.ceil((deadline - now) / 1000)
    if (seconds === remaining) return
    if (seconds > 0) remaining = seconds
    else if (phase === 'finished') reset(now)
    else {
      shots = []
      phase = 'finished'
      remaining = 8
      deadline = now + 8000
      const high = Math.max(...Array.from(players.values(), (p) => p.score))
      winners = Array.from(players.keys()).filter((id) => players.get(id).score === high)
    }
    broadcast(state())
  }

  return { action, move, leave }
}
