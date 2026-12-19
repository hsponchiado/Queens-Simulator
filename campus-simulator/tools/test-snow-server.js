import assert from 'node:assert/strict'
import test from 'node:test'
import { ground } from '../src/map.js'
import { world, EYE, CROUCH_DROP } from '../src/snowRules.js'
import { snowRoom } from './snowRoom.js'

function position(u, v, crouch = 0) {
  const [x, z] = world(u, v)
  return { x, z, west: false, bike: false, lift: 0, crouch }
}

function match(t, a, b) {
  let now = 0,
    tick
  t.mock.method(performance, 'now', () => now)
  t.mock.method(globalThis, 'setInterval', (callback) => {
    tick = callback
    return { unref: () => true }
  })
  t.mock.method(globalThis, 'clearInterval', () => {})
  const slots = new Map([
    [1, { state: a }],
    [2, { state: b }],
  ])
  const messages = []
  const room = snowRoom(slots, (peer, msg) => {
    if (peer === slots.get(1)) messages.push(msg)
  })
  for (const id of slots.keys()) room.action(id, { snow: 'join' })
  return {
    latest: (type) => messages.findLast((m) => m.snow === type),
    advance(ms) {
      now += ms
      tick()
    },
    move(pos) {
      const prev = slots.get(1).state
      slots.get(1).state = pos
      room.move(1, prev, false)
    },
    fire() {
      const dx = b.x - a.x,
        dz = b.z - a.z
      const distance = Math.hypot(dx, dz)
      room.action(1, { snow: 'throw', dx: dx / distance, dy: 0, dz: dz / distance })
    },
    up() {
      room.action(1, { snow: 'throw', dx: 0, dy: 1, dz: 0 })
    },
  }
}

test('straight shot hits at 95 m/s even across delayed ticks', (t) => {
  const game = match(t, position(0, -23), position(0, -13))
  game.fire()
  const shot = game.latest('shot')
  assert(Math.abs(Math.hypot(shot.vx, shot.vz) - 95) < 1e-6)
  game.advance(95)
  assert(!game.latest('impact'))
  game.advance(300)
  assert.equal(game.latest('impact').target, 2)
  assert.equal(game.latest('impact').y, shot.y)
  assert.equal(game.latest('state').players[0].score, 1)
})

test('crouch lowers both the target and the throw origin', (t) => {
  const a = position(0, -23)
  const game = match(t, a, position(0, -18, 1))
  game.fire()
  game.advance(400)
  assert.equal(game.latest('state').players[0].score, 0)
  game.move(position(0, -23, 1))
  game.fire()
  assert.equal(game.latest('shot').y, ground(a.x, a.z) + EYE - CROUCH_DROP)
  game.advance(100)
  assert.equal(game.latest('state').players[0].score, 1)
})

test('vertical shots expire', (t) => {
  const game = match(t, position(0, -23), position(0, -13))
  game.up()
  game.advance(2000)
  assert.equal(game.latest('impact').target, 0)
})

test('a low fort wall stops a crouching shot and permits a standing shot', (t) => {
  const game = match(t, position(31, 14, 1), position(33, 14))
  game.fire()
  game.advance(400)
  assert.equal(game.latest('impact').target, 0)
  game.move(position(31, 14))
  game.fire()
  game.advance(100)
  assert.equal(game.latest('impact').target, 2)
})

test('players cannot join inside or move through a fort wall', (t) => {
  const game = match(t, position(31, 14), position(32, 14))
  assert.deepEqual(
    game.latest('state').players.map((p) => p.id),
    [1],
  )
  game.move(position(33, 14))
  assert.deepEqual(game.latest('state').players, [])
})

test('jump slides sustain boosted speed without raising the walking limit', (t) => {
  const game = match(t, position(0, -24), position(0, 20))
  for (let i = 1; i <= 14; i++) {
    game.advance(100)
    game.move({ ...position(0, -24 + i * 1.25, 1), run: true })
  }
  assert.equal(game.latest('state').players.length, 2)
  for (let i = 15; i <= 26; i++) {
    game.advance(100)
    game.move(position(0, -24 + i * 1.25))
  }
  assert.equal(game.latest('state').players.length, 1)
})
