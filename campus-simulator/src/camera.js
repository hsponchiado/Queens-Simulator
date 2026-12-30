// The camera that follows the player. It trails, turns and zooms softly, and draws in before a wall
// or a tree comes between the two instead of jumping forward when it does.
import { MathUtils } from 'three'
const { damp } = MathUtils

// Directions to look out for obstacles, in radians from the camera, and how much each one counts.
const feelers = [0, 0.1, -0.1, 0.2, -0.2, 0.3, -0.3, 0.4, -0.4].map((a) => ({
  sin: Math.sin(a),
  cos: Math.cos(a),
  weight: (1 - Math.abs(a) / 0.5) ** 2,
}))

// Trail a moving target. Exact for steady motion, so uneven frames do not show as jitter.
function trail(at, from, to, rate, dt) {
  const lag = (to - from) / (dt * rate)
  return to - lag + (at - from + lag) * Math.exp(-rate * dt)
}

export function follower(blocked) {
  const aim = { x: 0, z: 0, y: 0, yaw: 0, pitch: 0 },
    eased = { ...aim },
    rates = { x: 14, z: 14, y: 12, yaw: 30, pitch: 30 },
    // out is how far the camera is from the player, across the ground.
    pose = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, out: 0 }
  let zoom = 0,
    share = 1,
    fresh = true
  // Open ground from the player towards the camera, up to the full distance.
  function open(x, z, dx, dz, full, step) {
    for (let i = 0.2; i < full; i += step)
      if (blocked(x + dx * i, z + dz * i, 0.22)) return Math.max(0.2, i - 0.25)
    return full
  }
  // Target: position, height of the point to look past, angles, zoom and extra distance.
  // first: through the player's own eyes. calm: no trailing, for people who prefer less motion.
  return (dt, target, { first = false, calm = false } = {}) => {
    const cut = fresh || !dt || Math.hypot(target.x - aim.x, target.z - aim.z) > 4
    fresh = false
    for (const key in aim) {
      const steady = calm && key !== 'y'
      eased[key] =
        cut || first || steady ? target[key] : trail(eased[key], aim[key], target[key], rates[key], dt)
      aim[key] = target[key]
    }
    zoom = cut ? target.zoom : damp(zoom, target.zoom, 10, dt)
    pose.yaw = eased.yaw
    pose.pitch = eased.pitch
    if (first) {
      share = 0
      Object.assign(pose, { x: eased.x, z: eased.z, y: eased.y, out: 0 })
      return pose
    }
    const radius = zoom + target.extra,
      flat = radius * Math.cos(eased.pitch)
    let dx = eased.x - Math.sin(eased.yaw) * flat - target.x,
      dz = eased.z - Math.cos(eased.yaw) * flat - target.z
    const full = Math.max(0.2, Math.hypot(dx, dz))
    dx /= full
    dz /= full
    let clear = full
    for (const { sin, cos, weight } of feelers) {
      const free = open(target.x, target.z, dx * cos + dz * sin, dz * cos - dx * sin, full, sin ? 0.36 : 0.18)
      clear = Math.min(clear, full - (full - free) * weight)
    }
    // Draw in quickly and move out again at leisure.
    share = cut ? clear / full : damp(share, clear / full, clear / full < share ? 20 : 4, dt)
    let out = share * full
    // Never stop inside a wall.
    while (out > 0.2 && blocked(target.x + dx * out, target.z + dz * out, 0.1)) out -= 0.06
    share = out / full
    pose.out = out
    pose.x = target.x + dx * out
    pose.z = target.z + dz * out
    pose.y = eased.y + radius * share * (0.15 - Math.sin(eased.pitch))
    return pose
  }
}
