import { WebSocketServer } from 'ws'
import { snowRoom } from './snowRoom.js'
import { outfit } from '../src/outfits.js'
import { mainFree } from '../src/map.js'
import { westFree } from '../src/westPlan.js'

import { randomUUID } from 'node:crypto'
export function attachRooms(server, accepts, verify) {
  const capacity = 15,
    rooms = new Set(),
    links = new Map()
  function deliver(link, west, name, text) {
    const sender = links.get(link)
    if (!sender?.state || sender.state.west !== west) return false
    for (const peer of sender.players.values())
      if (peer.state?.west === west) send(peer, { chat: true, name, text, west })
    return true
  }
  const room = new WebSocketServer({ noServer: true, maxPayload: 2048 })

  server.on('upgrade', (req, socket, head) => {
    if (!accepts(req)) return socket.destroy()
    room.handleUpgrade(req, socket, head, (ws) => room.emit('connection', ws))
  })
  function send(ws, data) {
    if (ws.bufferedAmount > 131072) ws.terminate()
    else if (ws.readyState === 1) ws.send(JSON.stringify(data))
  }
  room.on('connection', (ws) => {
    let slots = Array.from(rooms).find((r) => r.size < capacity)
    if (!slots) {
      slots = new Map()
      slots.snow = snowRoom(slots, send)
      rooms.add(slots)
    }
    let id = 1
    while (slots.has(id)) id++
    slots.set(id, ws)
    ws.players = slots
    const link = randomUUID()
    links.set(link, ws)
    const announce = () => {
      for (const p of slots.values()) send(p, { count: slots.size })
    }
    ws.alive = true
    ws.on('error', () => ws.terminate())
    ws.on('pong', () => {
      ws.alive = true
    })
    send(ws, { id, link })
    announce()
    let start = Date.now(),
      count = 0
    ws.on('message', (raw, binary) => {
      if (Date.now() - start >= 1000) {
        count = 0
        start = Date.now()
      }
      if (binary || ++count > 30) return ws.close(1008)
      let msg
      try {
        msg = JSON.parse(raw)
      } catch {
        return ws.close(1008)
      }
      if (verify && msg?.ticket) {
        const chat = verify(msg.ticket, link)
        if (!chat || chat.issued <= (ws.lastChat || 0)) return
        ws.lastChat = chat.issued
        deliver(link, chat.west, chat.name, chat.text)
        return
      }
      if (msg?.snow) return slots.snow.action(id, msg)
      const { x, z, face, west, run, bike, lift, crouch = 0, look } = msg ?? {}
      if (
        ![x, z, face, lift, crouch].every(Number.isFinite) ||
        ![west, run, bike].every((v) => typeof v === 'boolean') ||
        Math.abs(face) > Math.PI ||
        lift < 0 ||
        lift > 1 ||
        crouch < 0 ||
        crouch > 1 ||
        !(west ? westFree : mainFree)(x, z)
      )
        return ws.close(1008)
      if (!ws.state || look) ws.look = outfit(look)
      const joined = ws.state?.west !== west
      const prev = ws.state
      ws.state = { player: id, x, z, face, west, run, bike, lift, crouch }
      slots.snow.move(id, prev, joined)
      for (const peer of slots.values()) {
        if (peer === ws || !peer.state) continue
        if (peer.state.west !== west) {
          if (joined && prev) send(peer, { left: id })
          continue
        }
        if (joined) send(ws, { ...peer.state, look: peer.look })
        send(peer, { ...ws.state, look: joined || look ? ws.look : undefined })
      }
    })
    ws.on('close', () => {
      links.delete(link)
      slots.delete(id)
      slots.snow.leave(id)
      for (const peer of slots.values())
        if (ws.state && peer.state?.west === ws.state.west) send(peer, { left: id })
      if (!slots.size) rooms.delete(slots)
      else announce()
    })
  })
  setInterval(() => {
    for (const ws of links.values()) {
      if (!ws.alive) ws.terminate()
      else {
        ws.alive = false
        ws.ping()
      }
    }
  }, 15000).unref()
  return deliver
}
