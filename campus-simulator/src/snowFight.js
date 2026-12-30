import { Vector3 } from 'three'
import { snowArena } from './snowArena.js'
import { snowView } from './snowView.js'
import { insideArena } from './snowRules.js'
import { onWest } from './map.js'

export function snowFight(main, scene, camera, prepare, restore) {
  const arena = snowArena(main),
    visuals = snowView(scene, camera),
    dir = new Vector3()
  const hud = document.querySelector('#hud'),
    view = document.querySelector('#view')
  hud.insertAdjacentHTML(
    'beforeend',
    `
 <style>
 #snowJoin,#snowGame aside,#snowAmmo,#snowGame button,#snowClock{color:white;background:#081f3bf2;border:1px solid #ffffff50;box-shadow:0 4px 16px #04163030;border-radius:12px;font-weight:700}
 #snowJoin,#snowClock,#snowAmmo,#snowNotice{position:absolute;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center}
 #snowJoin{bottom:7%;padding:13px 20px;font-size:17px;border-bottom:4px solid #ffcb4c}
 #snowJoin small,#snowAmmo small{display:block;font-size:12px;margin-top:4px;color:#dce9ff}
 #snowJoin b,#snowGame strong,#snowGame aside b{color:#ffd365}
 #snowClock{top:18px;padding:10px 18px;font-size:17px;font-variant-numeric:tabular-nums}
 #snowAmmo{bottom:22px;padding:10px 18px}
 #snowAmmo i{display:inline-block;width:17px;height:17px;margin:0 4px;vertical-align:middle;border-radius:50%;background:#ffffff15;border:1px solid #a5bed9}
 #snowAmmo i.loaded{background:radial-gradient(circle at 35% 30%,white 25%,#b2d6ff)}
 #snowGame aside{position:absolute;right:var(--gap);top:86px;min-width:136px;padding:10px 14px;font-size:13px;line-height:1.6}
 #snowGame aside div{display:flex;justify-content:space-between;gap:12px}
 #snowGame aside div.me{color:#ffd365}
 #snowGame button{padding:10px 14px;font-size:14px}
 #snowGame button:active,#snowJoin:hover{background:#244d7b}
 #snowTouch{display:none;position:absolute;right:var(--gap);bottom:34px}
 #snowExit{position:absolute;top:var(--gap);left:var(--gap)}
 #snowNotice{top:33%;text-shadow:0 1px 4px #051426;font-size:19px;font-weight:800}
 #snowAim{position:absolute;left:50%;top:50%;width:16px;height:16px;transform:translate(-50%,-50%);border:2px solid white;border-radius:50%;box-shadow:0 0 3px #000,inset 0 0 3px #000}
 #snowAim:after{content:'';position:absolute;inset:4px;background:white;border-radius:50%}
 #hud.fighting :is(#mini,#marker,#tour,#bike,#time,#settings,#openChat,#toast,#sessionCount,#sound){display:none!important}
 @media(max-width:800px),(pointer:coarse){
 #snowTouch{display:flex;gap:6px}
 #snowGame #snowDuck{position:absolute;bottom:60px;right:126px;touch-action:none}
 #snowGame #snowDuck[aria-pressed=true]{background:#ffcb4c;color:#102443}
 #snowAmmo small{display:none}
 #snowAmmo{bottom:auto;top:65px;padding:6px 9px}
 #snowAmmo i{width:12px;height:12px;margin:0 2px}
 #snowJoin{bottom:max(23%,185px)}
 #snowClock{font-size:13px;top:14px;padding:10px;left:auto;right:var(--gap);transform:none}
 #snowGame aside{top:100px;padding:5px 9px;font-size:11px;min-width:0}
 #snowGame button{font-size:12px;padding:10px}
 #snowExit{top:14px}
 }
 </style>
 <button id="snowJoin" hidden>❄ Snowball fight <b>· Join (F)</b><small></small></button>
 <div id="snowGame" hidden>
 <button id="snowExit">Leave · Esc</button>
 <div id="snowClock"></div><aside></aside>
 <div id="snowAim"></div><div id="snowNotice" role="status"></div>
 <div id="snowAmmo"><span></span><small>Left-click to throw · Right-click to scoop · C to crouch · Shift + C to slide</small></div>
 <div id="snowTouch"><button>Scoop</button><button id="snowDuck">Crouch</button><button>Throw</button></div>
 </div>`,
  )
  const el = (s) => hud.querySelector(s),
    join = el('#snowJoin'),
    game = el('#snowGame')
  let id,
    send,
    me,
    pending = false,
    retryAt = 0,
    timeout = 0,
    near = false,
    players = [],
    phase,
    locked = false,
    noticeTimer,
    lastAction = 0
  function notice(text) {
    el('#snowNotice').textContent = text
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => (el('#snowNotice').textContent = ''), 1250)
  }
  function leave(notify = true) {
    if (!me && !pending) return
    if (notify) send?.({ snow: 'leave' })
    pending = false
    duck.setAttribute('aria-pressed', 'false')
    me = null
    game.hidden = true
    hud.classList.remove('fighting')
    if (document.pointerLockElement === view) document.exitPointerLock()
    restore()
    notice('')
  }
  function enter() {
    if (!near || me || pending || !send) return
    join.blur()
    prepare()
    pending = true
    retryAt = 0
    timeout = performance.now() + 3500
    join.hidden = true
    if (matchMedia('(pointer:fine)').matches) {
      // Embedded previews can deny pointer lock. Relative pointer movement still works.
      try {
        view.requestPointerLock?.()?.catch(() => {})
      } catch {}
    }
  }
  document.addEventListener('pointerlockchange', () => {
    if (locked && document.pointerLockElement !== view) leave()
    locked = document.pointerLockElement === view
    if (locked && !pending && !me) document.exitPointerLock()
  })
  function action(throwing) {
    if (!me || phase === 'finished' || performance.now() - lastAction < 160) return
    if (throwing && !me.ammo) return notice('Scoop more snow')
    if (!throwing && me.ammo === 5) return notice('Already full')
    lastAction = performance.now()
    camera.getWorldDirection(dir)
    send(throwing ? { snow: 'throw', dx: dir.x, dy: dir.y, dz: dir.z } : { snow: 'reload' })
  }
  const duck = el('#snowDuck')
  duck.onpointerdown = (e) => {
    duck.setPointerCapture(e.pointerId)
    duck.setAttribute('aria-pressed', 'true')
  }
  duck.onlostpointercapture = () => duck.setAttribute('aria-pressed', 'false')
  join.onclick = enter
  el('#snowExit').onclick = () => leave()
  el('#snowTouch button').onclick = () => action(false)
  el('#snowTouch button:last-child').onclick = () => action(true)
  view.oncontextmenu = (e) => {
    if (me) e.preventDefault()
  }
  function receive(msg) {
    if (msg.snow !== 'state') {
      visuals.event(msg)
      if (me && msg.snow === 'shot' && msg.id === id) visuals.event({ snow: 'myThrow' })
      if (me && msg.snow === 'impact' && msg.target) {
        if (msg.target === id) notice('Hit by Player ' + msg.id)
        else if (msg.id === id) notice('Hit! +1')
      }
      return
    }
    players = msg.players
    const next = players.find((p) => p.id === id)
    if (!next) {
      if (me) leave(false)
      return
    }
    if (!me && !pending) return
    if (me && next.ammo > me.ammo && phase === msg.phase) visuals.event({ snow: 'myReload' })
    pending = false
    me = next
    game.hidden = false
    hud.classList.add('fighting')
    phase = msg.phase
    const t = Math.ceil(msg.remaining)
    el('#snowClock').textContent =
      phase === 'waiting'
        ? 'Practice · Waiting for players'
        : phase === 'finished'
          ? (msg.winners.length !== 1
              ? 'Tie'
              : msg.winners.includes(id)
                ? 'You win!'
                : 'Player ' + msg.winners[0] + ' wins') +
            ' · ' +
            t
          : '❄  ' +
            Math.floor(t / 60) +
            ':' +
            String(t % 60).padStart(2, '0') +
            '   ·   ' +
            players.length +
            ' players'
    el('#snowAmmo span').innerHTML =
      Array.from({ length: 5 }, (_, i) => '<i class="' + (i < me.ammo ? 'loaded' : '') + '"></i>').join('') +
      ' <strong>' +
      me.ammo +
      ' / 5</strong>'
    el('#snowGame aside').innerHTML =
      '<b>HITS</b>' +
      players
        .slice()
        .sort((a, b) => b.score - a.score)
        .filter((p, i) => i < 4 || p === me)
        .map(
          (p) =>
            '<div class="' +
            (p === me ? 'me' : '') +
            '">' +
            (p === me ? 'You' : 'Player ' + p.id) +
            '<span>' +
            p.score +
            '</span></div>',
        )
        .join('')
  }
  return {
    get ducking() {
      return !!me && duck.getAttribute('aria-pressed') === 'true'
    },
    get active() {
      return !!me || pending
    },
    participant: (n) => players.find((p) => p.id === n),
    connect(n, relay) {
      leave(false)
      id = n
      send = relay
      players = []
      visuals.clear()
    },
    receive,
    leave,
    enter,
    action,
    update(dt, time, x, z, crouch) {
      near = !onWest && insideArena(x, z)
      if (!near) leave()
      join.hidden = !near || !!me || pending || !send
      if (!join.hidden) {
        const label = 'Tindall Field · ' + players.length + ' playing'
        if (join.lastElementChild.textContent !== label) join.lastElementChild.textContent = label
      }
      if (pending && performance.now() > timeout) leave()
      if (pending && performance.now() > retryAt) {
        send({ snow: 'join' })
        retryAt = performance.now() + 400
      }
      if (!onWest) arena(dt, time, x, z)
      visuals.update(dt, !!me, me?.ammo ?? 0, crouch)
    },
  }
}
