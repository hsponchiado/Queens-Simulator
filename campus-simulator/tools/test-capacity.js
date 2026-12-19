import { WebSocket } from 'ws'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { setTimeout as wait } from 'node:timers/promises'
const origin = 'http://127.0.0.1:' + (process.env.ROOM_PORT || 4188)
const sockets = []
async function join() {
  const ws = new WebSocket(origin + '/room', { origin })
  sockets.push(ws)
  ws.messages = []
  ws.on('message', (m) => ws.messages.push(JSON.parse(m)))
  await once(ws, 'message')
  ws.send(JSON.stringify({ x: -29.4, z: -33.5, face: 0, west: false, run: false, bike: false, lift: 0 }))
  return ws.messages[0]
}
async function post(action, data, cookie = '') {
  return fetch(origin + '/api/' + action, {
    method: 'POST',
    headers: { origin, cookie, 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
}
try {
  const { link } = await join()
  for (let i = 2; i <= 15; i++) assert.equal((await join()).id, i)
  assert.equal((await join()).id, 1)
  await wait(100)
  const [a, b] = sockets
  assert.equal(a.messages.filter((m) => m.player).length, 14)
  assert.equal(sockets[15].messages.at(-1).count, 1)
  const chat = { link, text: 'Hello', name: 'spoof', west: false }
  assert.equal((await post('chat', chat)).status, 401)
  const user = { username: 'Test' + Date.now(), password: 'test-password-only' }
  const created = await post('register', user)
  assert.equal(created.status, 200)
  const cookie = created.headers.get('set-cookie').split(';')[0]
  assert.equal((await post('chat', { ...chat, west: true }, cookie)).status, 409)
  assert.equal((await post('chat', chat, cookie)).status, 200)
  assert.equal((await post('chat', chat, cookie)).status, 429)
  await wait(100)
  assert.equal(b.messages.at(-1).name, user.username)
  assert(!sockets[15].messages.some((m) => m.chat || m.player))
  await post('logout', {}, cookie)
  assert.equal((await post('chat', chat, cookie)).status, 401)
  assert.equal((await post('login', { ...user, password: 'a-wrong-password' })).status, 401)
  assert.equal((await post('login', user)).status, 200)
  b.close()
  await once(b, 'close')
  assert.equal((await join()).id, 2)
  console.log('15+1 sessions, isolation, slot reuse, authentication and chat limits passed')
} finally {
  for (const s of sockets) s.close()
}
