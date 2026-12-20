import { CROUCH_DROP } from './snowRules.js'
import * as T from 'three'
import { walker } from './walker.js'
import { paint } from './mesh.js'
import { onWest } from './map.js'

import { campusChat } from './chat.js'
export function joinRoom(scene, spawn, reset, fight) {
  const chat = campusChat(reset, (ticket, connection) => {
    if (!connection || connection !== link || socket.readyState !== 1) return false
    socket.send(JSON.stringify({ ticket }))
    return true
  })
  const peers = new Map()
  let playerId,
    socket,
    link,
    lastPacket,
    lastLook,
    retry,
    here = onWest
  let nextSend = 0,
    first = true
  function clear(connection) {
    link = connection
    here = onWest
    fight.connect(
      playerId,
      link
        ? (msg) => {
            if (socket.readyState === 1) socket.send(JSON.stringify(msg))
          }
        : null,
    )
    chat.clear(link)
    for (const item of peers.values()) {
      item.target = null
      item.peer.root.visible = false
    }
  }
  function connect() {
    socket = new WebSocket(
      HOSTED ? 'wss://' + location.host + '/api/room' : 'ws://' + location.host + '/room',
    )
    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data)
      if (msg.id && msg.link) {
        playerId = msg.id
        clear(msg.link)
        if (first) spawn(msg.id)
        first = false
        lastPacket = lastLook = null
        return
      }
      if (msg.snow === 'shot') peers.get(msg.id)?.peer.throwBall()
      if (msg.snow) return fight.receive(msg)
      if (msg.count || msg.chat) return chat.receive(msg)
      if (msg.left) {
        const item = peers.get(msg.left)
        if (item) {
          item.target = null
          item.peer.root.visible = false
        }
        return
      }
      if (msg.west !== onWest) return
      let item = peers.get(msg.player)
      if (!item) {
        const peer = walker(scene, msg.look)
        peer.root.traverse((obj) => {
          obj.castShadow = false
        })
        const tag = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false }))
        tag.position.y = 2.28
        tag.scale.set(1.32, 0.33, 1)
        peer.root.add(tag)

        item = {
          peer,
          tag,
          lift: 0,
          crouch: 0,
          normal: nameTag(msg.player, false),
          match: nameTag(msg.player, true),
        }
        peers.set(msg.player, item)
        tag.material.map = item.normal
        tag.material.needsUpdate = true
      }

      const { peer, tag, target } = item
      if (msg.look) peer.dress(msg.look)
      if (!target || Math.hypot(target.x - msg.x, target.z - msg.z) > 6) {
        peer.root.position.set(msg.x, 0, msg.z)
        peer.root.rotation.y = msg.face + Math.PI
      }

      item.target = msg
    }
    socket.onclose = () => {
      clear(null)
      retry = setTimeout(connect, 2500)
    }
  }
  connect()
  addEventListener('pagehide', () => {
    clearTimeout(retry)
    socket.onclose = null
    socket.close()
  })
  addEventListener('pageshow', (e) => {
    if (e.persisted) connect()
  })
  return (dt, time, x, z, angle, run, bike, lift, appearance, crouch) => {
    if (here !== onWest) clear(link)
    if (link && socket.readyState === 1 && time >= nextSend && socket.bufferedAmount < 4096) {
      const face = Math.atan2(Math.sin(angle), Math.cos(angle))
      const state = { x, z, face, west: onWest, run, bike, lift, crouch }
      const packet = JSON.stringify(state)
      if (packet !== lastPacket || lastLook !== appearance) {
        if (lastLook !== appearance) state.look = appearance
        socket.send(JSON.stringify(state))
        lastPacket = packet
        lastLook = appearance
        nextSend = time + (fight.active ? 1 / 15 : 0.1)
      }
    }
    for (const item of peers.values()) {
      const { peer, tag, target } = item
      if (!target) continue
      if (Math.hypot(target.x - x, target.z - z) > 180) {
        peer.root.visible = false
        continue
      }

      const pos = peer.root.position
      const blend = 1 - Math.exp(-18 * dt)
      const dx = (target.x - pos.x) * blend,
        dz = (target.z - pos.z) * blend
      const yaw = peer.root.rotation.y - Math.PI
      const turn = target.face - yaw
      const face = yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * blend
      item.lift += (target.lift - item.lift) * blend
      item.crouch += ((target.crouch ?? 0) - item.crouch) * blend
      tag.position.y = 2.28 + item.lift - CROUCH_DROP * item.crouch
      const participant = fight.participant(target.player)
      peer.move(
        pos.x + dx,
        pos.z + dz,
        face,
        Math.hypot(dx, dz),
        time,
        target.run,
        target.bike,
        item.lift,
        item.crouch,
        participant?.ammo > 0,
      )
      const distance = Math.hypot(pos.x - x, pos.z - z)
      peer.root.visible = distance > 0.48 && distance < 180
      const fighting = !!participant
      tag.material.map = fighting ? item.match : item.normal
      // Keep the match badge legible across the pitch without enlarging nearby tags.
      const scale = fighting ? T.MathUtils.clamp(distance / 10, 1, 3) : 1
      tag.scale.set((fighting ? 1.65 : 1.32) * scale, 0.33 * scale, 1)
      tag.position.y += (scale - 1) * 0.17
      tag.material.color.setHex(fighting ? 0xffffff : 0x999999)
      tag.visible = fight.active ? fighting : distance < 48
    }
  }
}

// Keep the snowflake visible even while the player is throwing or out of ammo.
function nameTag(id, fighting) {
  const width = fighting ? 320 : 256
  return paint(
    width,
    (c) => {
      c.fillStyle = '#102443'
      c.beginPath()
      c.roundRect(0, 0, width, 64, 32)
      c.fill()
      if (fighting) {
        c.save()
        c.translate(34, 32)
        c.fillStyle = '#18649a'
        c.beginPath()
        c.arc(0, 0, 28, 0, Math.PI * 2)
        c.fill()
        c.strokeStyle = '#f4fdff'
        c.lineWidth = 3.5
        c.lineCap = 'round'
        c.beginPath()
        for (let i = 0; i < 6; i++) {
          c.rotate(Math.PI / 3)
          c.moveTo(0, 0)
          c.lineTo(0, 20)
          c.moveTo(-6, 15)
          c.lineTo(0, 10)
          c.lineTo(6, 15)
        }
        c.stroke()
        c.restore()
      }
      c.fillStyle = '#ffda77'
      c.font = 'bold 36px Arial'
      c.textAlign = 'center'
      c.fillText('Player ' + id, width - 128, 45)
    },
    64,
  )
}
