import assert from 'node:assert/strict'
import { follower } from '../src/camera.js'

// A tree trunk behind the player and a long wall to one side.
const blocked = (x, z, r) => Math.hypot(x - 0.3, z + 3) < 0.4 + r || x > 4 - r
const start = { x: 0, z: 0, y: 1.4, yaw: 0.6, pitch: 0.07, zoom: 6.1, extra: 0 }

function walk(options, move) {
  const chase = follower(blocked),
    target = { ...start }
  let last,
    jump = 0
  for (let i = 0; i < 400; i++) {
    // Uneven frames, as on a busy machine.
    const dt = i ? (i % 3 ? 0.014 : 0.022) : 0
    move(target, dt, i)
    const now = { ...chase(dt, target, options) }
    assert(!blocked(now.x, now.z, 0.05), 'camera inside something at frame ' + i)
    if (last) jump = Math.max(jump, Math.hypot(now.x - last.x, now.y - last.y, now.z - last.z))
    last = now
  }
  return { jump, last, target }
}
const spin = walk({}, (t, dt, i) => i < 300 && (t.yaw += dt * 1.6))
assert(spin.jump < 0.9, 'jumped ' + spin.jump + ' m while turning')
assert(Math.abs(spin.last.yaw - spin.target.yaw) < 0.001)

// It trails a run by a little and catches up on stopping.
const run = walk({}, (t, dt, i) => i < 200 && (t.z += 8.2 * dt))
assert(run.jump < 0.25)
assert(Math.abs(Math.hypot(run.last.x - run.target.x, run.last.z - run.target.z) - 6.1) < 0.1)

// Travel arrives at once, and the first person view follows exactly.
walk({ first: true }, (t, dt) => (t.x -= 3 * dt))
const chase = follower(() => false)
chase(0, start)
assert(Math.abs(chase(0.016, { ...start, x: -90 }).x + 90) < 7)
const eyes = chase(0.016, { ...start, yaw: 2 }, { first: true })
assert.deepEqual([eyes.x, eyes.z, eyes.yaw], [0, 0, 2])

// Without trailing, for people who prefer less motion.
chase(0.016, start, { calm: true })
assert.equal(chase(0.016, { ...start, yaw: 1 }, { calm: true }).yaw, 1)
console.log('Camera trails, turns, avoids walls and arrives cleanly.')
