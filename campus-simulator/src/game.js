import { closet } from './closet.js'
import { kingstonTime } from './kingston.js'
import { buildWest, westMap } from './west.js'
import { westStops, westExtra, westFree } from './westPlan.js'
import { mainFree, onWest, setWest } from './map.js'
import crestUrl from './queens-crest.png'
import { parking, traffic } from './traffic.js'
import { flightControls, landing } from './flight.js'
import { vicPit } from './vicPit.js'
import { life } from './life.js'
import * as T from 'three'
import { architecture } from './architecture.js'
import { landscape, sky } from './outdoors.js'
import { stops as mainStops, extra, ground, blocked, free, clamp, canvas, drawMap, mapPin } from './map.js'
import { walker } from './walker.js'
const $ = (s) => document.querySelector(s)
const use = (s, id) => $(s + ' use').setAttribute('href', '#' + id)
const loading = $('#loading'),
  view = $('#view'),
  panel = $('#panel'),
  contents = $('#contents')
let stops = mainStops
const cfg = {
  westVisited: [],
  hints: true,
  markers: true,
  shadows: true,
  quality: 1.25,
  visited: [],
}
try {
  Object.assign(cfg, JSON.parse(localStorage.getItem('queensWalkV1') || '{}'))
} catch {}
// Discard the saved fixed preset from older builds.
delete cfg.time
const visited = () => (onWest ? cfg.westVisited : cfg.visited)
function save() {
  try {
    localStorage.setItem('queensWalkV1', JSON.stringify(cfg))
  } catch {}
}
function init(crest) {
  const renderer = new T.WebGLRenderer({ canvas: view, antialias: true, powerPreference: 'high-performance' })
  renderer.shadowMap.enabled = cfg.shadows
  renderer.shadowMap.type = T.PCFSoftShadowMap
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(58, 1, 0.05, 780)
  const { sky: dome, group: clouds, material: skyMat } = sky(scene)
  const sun = new T.DirectionalLight(0xffedc9, 2.1),
    ambient = new T.HemisphereLight(0xfff5ef, 0xdad6ff, 1.55)
  scene.add(ambient, sun, sun.target)
  sun.castShadow = cfg.shadows
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 60, bottom: -60, near: 0.5, far: 245 })
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.045
  scene.fog = new T.FogExp2(0xffefd3, 0.0059)
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, cfg.quality, 2100 / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()
  const main = new T.Group(),
    west = new T.Group()
  scene.add(main, west)
  let campus
  const changeLights = architecture(main, crest)
  parking(main)
  landscape(main)
  const player = walker(scene, cfg.appearance),
    customize = closet(cfg, player, save),
    animatePeople = life(main),
    animatePit = vicPit(main),
    animateTraffic = traffic(main),
    animate = (time, x, z) => {
      animatePeople(time, x, z)
      animatePit(time, x, z, period === 3)
      animateTraffic(time, x, z)
    }
  const times = [
    ['Morning', '8:00 AM', 0x67b1ee, 0xffe3b7, 0xffdeaa, 1.95, 0xfff6ee, 1.77],
    ['Afternoon', '2:30 PM', 0x2789e1, 0xfff2d2, 0xffeed4, 2.14, 0xf3f8ff, 1.59],
    ['Sunset', '6:15 PM', 0x756bd0, 0xffad6c, 0xff9347, 2.55, 0xffafba, 1.17],
    ['Night', '9:00 PM', 0x091743, 0x465880, 0xadbfff, 0.71, 0x97acff, 0.81],
  ]
  let period, lastMinute
  let automatic = true
  function syncClock() {
    const now = Date.now()
    const minute = Math.floor(now / 60000)
    if (minute === lastMinute) return
    lastMinute = minute
    const current = kingstonTime(now)
    if (current.period !== period) light(current.period)
    $('#time span').textContent = current.label
  }
  function light(id) {
    period = id
    changeLights(id)
    campus?.light(id)
    const [, label, top, fog, k, p, h, l] = times[id]
    $('#time span').textContent = label
    use('#time', id === 3 ? 'moon' : 'sun')
    skyMat.uniforms.zenith.value.set(top)
    skyMat.uniforms.horizon.value.set(fog)
    scene.fog.color.set(fog)
    ambient.color.set(h)
    ambient.intensity = l
    sun.color.set(k)
    sun.intensity = p
    ambient.groundColor.set(id === 3 ? 0x8077ba : id === 2 ? 0xbb9abf : 0xddd9ff)
  }
  syncClock()
  // Geometry beyond the fog is invisible, so skip whole distant blocks.
  const culled = []
  main.traverse((m) => {
    if (!m.isMesh || m === dome || m.parent !== main || !m.frustumCulled) return
    if (!m.boundingSphere && m.isInstancedMesh) m.computeBoundingSphere()
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere()
    const sphere = m.boundingSphere || m.geometry.boundingSphere
    if (sphere.radius > 500) return
    culled.push({
      m,
      u: sphere.center.x + m.position.x,
      v: sphere.center.z + m.position.z,
      r: 330 + sphere.radius,
    })
  })
  let lastX = Infinity,
    lastZ = Infinity
  let x,
    z,
    yaw,
    pitch,
    face,
    zoom = 6.1,
    overlook = 0,
    descending = false,
    goal = stops.find((s) => !visited().includes(s.id)),
    elapsed = 0
  const flight = LOCAL_FLIGHT ? flightControls(toggleFlight) : { active: false, reset() {} }
  let riding = false
  let airTime = 0
  const jumpButton = $('#jump')
  function takeOff() {
    if (airTime || flight.active || panel.open) return
    airTime = riding ? 0.49 : 0.72
    jumpButton.setAttribute('aria-disabled', 'true')
  }
  function land() {
    airTime = 0
    jumpButton.removeAttribute('aria-disabled')
  }
  jumpButton.onclick = takeOff
  $('#jumpHint button').onclick = takeOff
  const bike = $('#bike')
  function setBike(on) {
    if (airTime) return
    riding = on
    bike.setAttribute('aria-pressed', String(on))
    bike.querySelector('span').textContent = on ? 'Get off' : 'Bike'
    bike.title = on ? 'Get off bike (E)' : 'Ride bike (E)'
    $('#speedHint').textContent = on ? 'Sprint' : 'Run'
    $('#run').textContent = on ? 'Sprint' : 'Run'
    bike.blur()
  }
  bike.onclick = () => {
    if (!flight.active && !panel.open) setBike(!riding)
  }
  function toggleFlight() {
    if (panel.open) return
    if (flight.active) {
      const [lx, lz] = landing(x, z)
      if (Math.hypot(lx - x, lz - z) > 1) toast('Landed on nearby open ground')
      x = lx
      z = lz
      face = yaw
      pitch = 0.055
    } else {
      pitch = -0.62
      overlook = 0
    }
    land()
    setBike(false)
    flight.set(!flight.active)
    lastX = Infinity
    $('#fly').blur()
  }
  function travelTo(s) {
    land()
    if (riding) setBike(false)
    if (flight.active) flight.set(false)
    x = s.x
    z = s.z
    if (!free(x, z)) throw new Error('Arrival point blocked at ' + s.name)
    yaw = Math.atan2(s.tx - x, s.tz - z)
    face = yaw
    overlook = s.name === 'Tindall Field' || s.name === 'Nixon Field' || s.name.endsWith('Midfield') ? 1 : 0
    descending = false
    pitch =
      s.pitch ??
      [0.074, 0.125, 0.143, 0.15, 0.21, 0.203, 0.014, 0.151, 0.042][s.id] ??
      {
        'ARC · Queen’s Centre': 0.124,
        'Goodwin Hall': 0.2,
        'Biosciences Complex': 0.18,
        'Mitchell Hall': 0.164,
      }[s.name] ??
      0.075
    if (s.id !== undefined) goal = s
  }
  travelTo(stops[0])
  if (visited().includes(0)) goal = stops.find((s) => !visited().includes(s.id))
  const mainAtlas = canvas(2304, (c) => {
    c.scale(1.92, 1.92)
    c.translate(600, 600)
    drawMap(c)
  })
  let westAtlas,
    atlas = mainAtlas
  function switchCampus(next) {
    if (next === onWest) return
    setWest(next)

    main.visible = !next
    west.visible = next
    stops = next ? westStops : mainStops
    atlas = next ? westAtlas : mainAtlas
    goal = null
    lastX = Infinity
    $('.where').textContent = next ? 'West Campus' : 'Kingston, Ontario'
    updateHud()
  }
  const radar = $('#radar').getContext('2d')
  function arrow(c, u, v, r) {
    c.save()
    c.translate(u, v)
    c.rotate(Math.PI - yaw)
    c.beginPath()
    c.moveTo(0, -r)
    c.lineTo(0.68 * r, 0.76 * r)
    c.lineTo(0, 0.45 * r)
    c.lineTo(-0.68 * r, 0.76 * r)
    c.closePath()
    c.lineJoin = 'round'
    c.strokeStyle = '#ffffff'
    c.lineWidth = r * 0.26
    c.shadowColor = '#2229'
    c.shadowBlur = r * 0.35
    c.stroke()
    c.fillStyle = '#163b75'
    c.fill()
    c.restore()
  }
  function mini() {
    let scale = flight.active ? 1.36 : 3.1,
      w = (440 / scale) * 1.92
    radar.drawImage(atlas, (600 + x) * 1.92 - w / 2, (600 + z) * 1.92 - w / 2, w, w, 0, 0, 440, 440)
    radar.fillStyle = '#ffffff25'
    radar.fillRect(0, 0, 440, 440)
    radar.beginPath()
    radar.moveTo(220, 220)
    radar.arc(220, 220, 163, Math.PI / 2 - yaw - 0.69, Math.PI / 2 - yaw + 0.69)
    const g = radar.createRadialGradient(220, 220, 10, 220, 220, 163)
    g.addColorStop(0, '#28509e88')
    g.addColorStop(1, '#28509e00')
    radar.fillStyle = g
    radar.fill()
    for (let s of stops) {
      let a = (s.tx - x) * scale,
        b = (s.tz - z) * scale,
        t = Math.hypot(a, b)
      if (t > 192 && s !== goal) continue
      let l = Math.min(1, 192 / t)
      radar.beginPath()
      radar.arc(220 + a * l, 220 + b * l, s === goal ? 16 : 10, 0, 7)
      radar.fillStyle = s === goal ? '#ffbc35' : visited().includes(s.id) ? '#368355' : 'white'
      radar.fill()
      radar.lineWidth = 5
      radar.strokeStyle = '#233858'
      radar.stroke()
    }
    arrow(radar, 220, 220, 37)
  }
  const keys = new Set()
  let touchX = 0,
    touchY = 0,
    running = false,
    drag = null,
    joy = null,
    toastTimer,
    audio
  function toast(t) {
    $('#toast').textContent = t
    $('#toast').classList.add('on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => $('#toast').classList.remove('on'), 2600)
  }
  const mark = $('#marker'),
    project = new T.Vector3()
  function marker() {
    const s = goal
    if (!s || !cfg.markers) {
      mark.hidden = true
      return
    }
    const dist = Math.hypot(s.tx - x, s.tz - z)
    project
      .set(
        s.tx,
        ground(s.tx, s.tz) + (s.name === 'Richardson Stadium' ? 9 : Math.min(9, 4 + dist * 0.08)),
        s.tz,
      )
      .project(camera)
    mark.hidden =
      project.z > 1 || project.z < 0 || Math.abs(project.x) > 0.88 || Math.abs(project.y) > 0.74 || dist > 220
    mark.style.left = (project.x + 1) * 50 + '%'
    mark.style.top = (1 - project.y) * 50 + '%'
    if ($('#marker b').textContent !== s.name) $('#marker b').textContent = s.name
    $('#marker span').textContent = Math.round(dist) + ' m'
  }
  function updateHud() {
    $('#hints').hidden = !cfg.hints
    $('#tour span').textContent = visited().length + ' / ' + stops.length
  }
  updateHud()
  function checkTour() {
    for (let s of stops) {
      if (Math.hypot(s.tx - x, s.tz - z) > 12 || visited().includes(s.id)) continue
      visited().push(s.id)
      save()
      updateHud()
      chime()
      if (goal === s || !goal || visited().length === stops.length)
        goal = stops.find((t) => !visited().includes(t.id))
      toast(
        goal
          ? s.name + ' visited · ' + visited().length + ' of ' + stops.length
          : 'Tour complete! All landmarks visited.',
      )
    }
  }
  function chime() {
    if (audio?.state !== 'running') return
    for (let i = 0; i < 3; i++) {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.13
      o.frequency.value = [523, 659, 784][i]
      o.connect(g).connect(audio.destination)
      g.gain.setValueAtTime(0.055, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.75)
      o.start(t)
      o.stop(t + 0.76)
    }
  }
  function reset() {
    keys.clear()
    flight.reset()
    drag = null
    joy = null
    touchX = touchY = 0
    $('#joy div').style.transform = ''
  }
  addEventListener('blur', reset)
  view.onpointerdown = (e) => {
    drag = e.pointerId
    view.setPointerCapture(e.pointerId)
  }
  view.onpointermove = (e) => {
    if (drag === e.pointerId) {
      yaw += e.movementX * 0.005
      pitch = clamp(pitch + e.movementY * 0.004, flight.active ? -1.53 : -0.94, flight.active ? 0.08 : 0.85)
    }
  }
  view.onlostpointercapture = () => (drag = null)
  view.onwheel = (e) => {
    if (flight.active) return flight.wheel(e.deltaY)
    descending = true
    zoom = clamp(zoom + e.deltaY * 0.004, 2.8, 10)
  }
  const stick = $('#joy')
  function moveStick(e) {
    if (e.pointerId !== joy) return
    const rect = stick.getBoundingClientRect()
    let a = e.clientX - rect.x - rect.width / 2,
      b = e.clientY - rect.y - rect.height / 2,
      k = Math.max(32, Math.hypot(a, b))
    touchX = a / k
    touchY = -b / k
    $('#joy div').style.transform = 'translate(' + touchX * 28 + 'px,' + -touchY * 28 + 'px)'
  }
  stick.onpointerdown = (e) => {
    joy = e.pointerId
    stick.setPointerCapture(joy)
    moveStick(e)
  }
  stick.onpointermove = moveStick
  stick.onlostpointercapture = () => {
    joy = null
    touchX = touchY = 0
    $('#joy div').style.transform = ''
  }
  $('#run').onclick = () => {
    running = !running
    $('#run').classList.toggle('active', running)
  }
  addEventListener('keydown', (e) => {
    if ($('#hud').inert || $('#closet').open) return
    if (e.target instanceof HTMLInputElement && e.target.type === 'search') return
    if (e.key.toLowerCase() === 'm' && !e.repeat && !e.metaKey && !e.ctrlKey) {
      panel.open ? panel.close() : openMap()
      return
    }
    if (panel.open || e.metaKey || e.ctrlKey || e.altKey) return
    if (e.code === 'KeyE' && !flight.active) {
      if (!e.repeat) setBike(!riding)
      return
    }
    if (LOCAL_FLIGHT && e.code === 'KeyF') {
      if (!e.repeat) toggleFlight()
      return
    }
    if (e.code === 'Space') {
      e.preventDefault()
      if (!flight.active) {
        if (!e.repeat) takeOff()
        return
      }
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      settings()
      return
    }
    keys.add(e.code)
  })
  addEventListener('keyup', (e) => keys.delete(e.code))
  function step(dt) {
    const down = (k) => Number(keys.has(k))
    let f = down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown') + touchY
    let r = down('KeyD') - down('KeyA') + touchX
    yaw += (down('ArrowLeft') - down('ArrowRight')) * dt * 2
    const run = running || keys.has('ShiftLeft') || keys.has('ShiftRight')
    const speed =
      ((flight.active ? (run ? 72 : 32) : riding ? (run ? 25 : 12) : run ? 8.2 : 3.55) * dt) /
      Math.max(1, Math.hypot(f, r))
    const dx = (Math.sin(yaw) * f - Math.cos(yaw) * r) * speed,
      dz = (Math.cos(yaw) * f + Math.sin(yaw) * r) * speed
    const ox = x,
      oz = z
    if (flight.active) {
      x = clamp(x + dx, onWest ? -229 : -509, onWest ? 229 : 420)
      z = clamp(z + dz, onWest ? -312 : -453, onWest ? 312 : 499)
    } else {
      if (free(x + dx, z)) x += dx
      if (free(x, z + dz)) z += dz
    }
    let dist = Math.hypot(x - ox, z - oz)
    if (!flight.active && dist > 0.0001) {
      let turn = Math.atan2(dx, dz) - face
      face += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 13)
      checkTour()
    }
    let lift = 0
    if (airTime > 0) {
      const duration = riding ? 0.49 : 0.72
      airTime = Math.max(0, airTime - dt)
      lift = 6.8 * airTime * (duration - airTime)
      if (!airTime) land()
    }
    if (!flight.active) player.move(x, z, face, dist, elapsed, run, riding, lift)
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw),
      y = ground(x, z)
    // Frame the turf on arrival. Ease back to the player's camera on the first input.
    if (dist || lift || drag !== null || down('ArrowLeft') || down('ArrowRight')) descending = true
    if (descending) overlook = Math.max(0, overlook - dt * 0.84)
    const blend = overlook * overlook * (3 - 2 * overlook)
    const viewPitch = pitch - 0.78 * blend
    let radius = flight.active ? 0 : zoom + 12 * blend
    for (let i = 0.2; i < radius; i += 0.18)
      if (blocked(x - ux * i, z - uz * i, 0.22)) {
        radius = Math.max(0.2, i - 0.25)
        break
      }
    player.root.visible = radius > 1.25
    let offset = radius * Math.cos(viewPitch)
    const cy = Math.max(
      ground(x - ux * offset, z - uz * offset) + 0.47,
      y + lift * 0.24 + 1.37 + radius * 0.15 - radius * Math.sin(viewPitch) + 9 * blend,
    )
    camera.position.set(x - ux * offset, flight.active ? flight.update(x, z, dt, down) : cy, z - uz * offset)
    scene.fog.density = flight.active ? 0.0039 : 0.0059
    camera.rotation.order = 'YXZ'
    camera.rotation.set(viewPitch, Math.PI + yaw, 0)
    camera.fov = (innerHeight > innerWidth ? 74 : 58) + (run && dist ? 4 : 0)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    dome.position.copy(camera.position)
    clouds.rotation.y = elapsed * 0.002
    sun.target.position.set(x, y, z)
    sun.position.set(x - 79, y + [44, 77, 26, 78][period], z - 44)
    if (!onWest && Math.abs(x - lastX) + Math.abs(z - lastZ) > 6) {
      lastX = x
      lastZ = z
      for (let { m, u, v, r } of culled)
        m.visible = (u - x) ** 2 + (v - z) ** 2 < (r + (flight.active ? 120 : 0)) ** 2
    }
    if (onWest) campus.animate(elapsed, x, z)
    else animate(elapsed, x, z)
    mini()
    marker()
  }
  function open(title, wide = false) {
    reset()
    panel.classList.toggle('wide', wide)
    $('.top h2').textContent = title
    contents.replaceChildren()
    if (!panel.open) panel.showModal()
  }
  function button(parent, label, fn, state = false) {
    const b = document.createElement('button')
    b.className = 'action' + (state ? ' active' : '')
    b.textContent = label
    b.onclick = fn
    parent.append(b)
    return b
  }
  function section(cls = '', html = '') {
    const el = document.createElement('div')
    el.className = cls
    el.innerHTML = html
    contents.append(el)
    return el
  }
  function travel(s) {
    travelTo(s)
    panel.close()
    if (s.id === undefined) goal = null
    if (!cfg.markers || s.id === undefined) toast(s.name)
  }
  function pickTime() {
    const group = section('options')
    button(
      group,
      'Live Kingston time',
      () => {
        automatic = true
        lastMinute = undefined
        syncClock()
        panel.close()
      },
      automatic,
    )
    for (let i = 0; i < 4; i++)
      button(
        group,
        times[i][0],
        () => {
          automatic = false
          light(i)
          panel.close()
        },
        !automatic && period === i,
      )
  }
  function settings() {
    open('Settings')
    button(section('options'), 'Customize character', customize)
    section('', 'Time of day')
    pickTime()
    section('', 'Render quality')
    const presets = section('options')
    for (let [name, q] of [
      ['Low', 0.72],
      ['Medium', 1.25],
      ['High', 2],
    ]) {
      button(
        presets,
        name,
        () => {
          cfg.quality = q
          resize()
          save()
          settings()
        },
        q === cfg.quality,
      )
    }
    for (let [id, title] of [
      ['shadows', 'Sun shadows'],
      ['markers', 'Show tour marker'],
      ['hints', 'Keyboard guide'],
    ]) {
      const row = section(
        'setting',
        '<label for="' + id + '">' + title + '</label><input id="' + id + '" type="checkbox">',
      )
      const input = row.querySelector('input')
      input.checked = cfg[id]
      input.onchange = () => {
        cfg[id] = input.checked
        save()
        updateHud()
        if (id === 'shadows') {
          renderer.shadowMap.enabled = cfg.shadows
          sun.castShadow = cfg.shadows
          main.traverse((m) => {
            if (m.material) m.material.needsUpdate = true
          })
        }
      }
    }
    section(
      '',
      '<p>Walk with WASD or use the touch joystick. Press E or tap Bike to ride. Press E again or tap Get off to walk. Hold Shift to sprint on the bike. ' +
        (LOCAL_FLIGHT ? 'Press F to fly or land. Use E and Q to change altitude. ' : '') +
        ' Map travel returns you to walking. Drag to turn, scroll to zoom and hold Shift to run. Press M for the map. Escape opens or closes settings.</p>',
    )
    button(contents, 'Return to University Avenue', () => travel(stops[0]))
    section(
      '',
      '<p class="credits">Unofficial campus walk · Map © OpenStreetMap contributors, ODbL. Elevation from Mapzen terrain tiles. Buildings and paths are approximate.</p>',
    )
  }
  function tour(selected = goal || stops[0]) {
    open('Campus tour')
    const count = visited().length
    section(
      '',
      '<p>' +
        count +
        ' of ' +
        stops.length +
        ' visited. ' +
        (count === stops.length
          ? 'You’ve completed the walk!'
          : 'Walk within 12 m of a pin to mark it visited. Follow the gold dot on the minimap.') +
        '</p>',
    )
    const list = section('tourRows')
    for (let s of stops) {
      const el = button(list, '', () => tour(s))
      el.className = 'place'
      el.innerHTML =
        '<i>' +
        (visited().includes(s.id) ? '✓' : s.id + 1) +
        '</i>' +
        s.name +
        '<small>' +
        Math.round(Math.hypot(s.tx - x, s.tz - z)) +
        ' m</small>'
      if (s === selected) {
        const tip = document.createElement('div')
        tip.className = 'tip'
        tip.innerHTML = s.tip + '<br>'
        list.append(tip)
        button(
          tip,
          'Set marker',
          () => {
            goal = s
            cfg.markers = true
            save()
            panel.close()
            toast('Tracking ' + s.name)
          },
          true,
        )
        button(tip, 'Go nearby', () => travel(s))
      }
    }
    const bottom = section('options')
    button(bottom, 'Campus map', openMap)
    if (count)
      button(bottom, 'Reset tour', (e) => {
        if (e.currentTarget.textContent === 'Confirm reset') {
          visited().length = 0
          save()
          goal = stops[0]
          updateHud()
          tour()
        } else e.currentTarget.textContent = 'Confirm reset'
      })
  }
  function openMap(selected = onWest) {
    const preview = typeof selected === 'boolean' ? selected : onWest
    open('Campus map', true)
    const tabs = section('campuses')
    tabs.setAttribute('role', 'group')
    tabs.setAttribute('aria-label', 'Campus')
    for (const isWest of [false, true]) {
      const tab = button(
        tabs,
        isWest ? 'West Campus' : 'Main Campus',
        () => {
          openMap(isWest)
          $('.campuses .active').focus()
        },
        preview === isWest,
      )
      tab.setAttribute('aria-pressed', String(preview === isWest))
    }
    section('', '<p>Choose a pin or open ground to travel. North is up.</p>')
    // Register trees and vehicles before validating a custom map click.
    if (preview && !campus) {
      west.visible = false
      campus = buildWest(west)
      campus.light(period)
    }
    if (preview && !westAtlas)
      westAtlas = canvas(2304, (c) => {
        c.scale(1.92, 1.92)
        c.translate(600, 600)
        westMap(c)
      })
    const zoomMap = preview ? 1.82 : 1.18,
      cx = preview ? 600 : 653,
      cz = preview ? 600 : 593
    const go = (s) => {
      switchCampus(preview)
      travel(s)
    }
    const box = section(
      'mapview',
      '<div id="mapholder"></div><div id="places"><input type="search" id="findPlace" placeholder="Find a place or number" aria-label="Find a place or number"><span id="noPlace" hidden>No matching places</span></div>',
    )
    const points = preview ? [...westStops, ...westExtra] : [...mainStops, ...extra]
    const big = canvas(1200, (c) => {
      c.translate(cx, cz)
      c.scale(zoomMap, zoomMap)
      c.drawImage(preview ? westAtlas : mainAtlas, -600, -600, 1200, 1200)
      c.textAlign = 'center'
      c.font = 'bold 17px DM'
      c.fillStyle = '#4c504e'
      for (let [name, a, b, angle] of preview
        ? [
            ['UNION ST', 112, 266, -0.246],
            ['HARGREAVES WAY', 100, -171, -1.57],
            ['STADIUM LN', -183, -170, -1.57],
          ]
        : [
            ['UNION STREET', -300, -202, 0],
            ['UNIVERSITY AVE', -33, 119, -1.57],
            ['STUART STREET', 155, 214, 0],
            ['LAKE ONTARIO', -282, 488, 0],
          ]) {
        c.save()
        c.translate(a, b)
        c.rotate(angle)
        c.lineWidth = 4
        c.strokeStyle = '#fff8'
        c.strokeText(name, 0, 0)
        c.fillText(name, 0, 0)
        c.restore()
      }
      for (let [i, s] of points.entries()) {
        const [u, v] = mapPin(s)
        c.beginPath()
        c.arc(u, v, preview ? 11 : 15.3, 0, Math.PI * 2)
        c.fillStyle =
          goal === s
            ? '#f9b531'
            : cfg[preview ? 'westVisited' : 'visited'].includes(i)
              ? '#257956'
              : '#1a304d'
        c.fill()
        c.lineWidth = 3
        c.strokeStyle = 'white'
        c.stroke()
        c.fillStyle = goal === s ? '#132641' : 'white'
        c.font = preview ? 'bold 12px DM' : 'bold 16px DM'
        c.fillText(i + 1, u, v + (preview ? 4 : 6))
      }
      if (preview === onWest) arrow(c, x, z, preview ? 11 : 17)
    })
    big.id = 'big'
    box.querySelector('#mapholder').append(big)
    big.onclick = (e) => {
      let r = big.getBoundingClientRect(),
        m = Math.min(r.width, r.height)
      let u = (((e.clientX - r.left - (r.width - m) / 2) * 1200) / m - cx) / zoomMap,
        v = (((e.clientY - r.top - (r.height - m) / 2) * 1200) / m - cz) / zoomMap
      let s,
        best = preview ? 14 : 19
      for (const candidate of points) {
        const [px, pz] = mapPin(candidate)
        const d = Math.hypot(u - px, v - pz)
        if (d < best) {
          s = candidate
          best = d
        }
      }
      if (s) go(s)
      else if ((preview ? westFree : mainFree)(u, v)) {
        go({ name: 'Custom location', x: u, z: v, tx: u, tz: v - 10 })
      } else {
        const p = contents.querySelector('p')
        p.textContent = 'Choose open ground on campus or select a numbered place.'
      }
    }
    for (let [i, s] of points.entries()) {
      const row = button($('#places'), '', () => go(s))
      row.className = 'place' + (goal === s ? ' active' : '')
      row.innerHTML = '<i>' + (i + 1) + '</i>' + s.name
    }
    const search = $('#findPlace'),
      list = $('#places')
    const normalize = (name) =>
      name
        .normalize('NFD')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
    const rows = [...list.querySelectorAll('button')]
    search.oninput = () => {
      const query = normalize(search.value)
      rows.forEach((row, i) => {
        row.hidden = String(i + 1) !== query && !normalize(points[i].name).includes(query)
      })
      $('#noPlace').hidden = rows.some((row) => !row.hidden)
      list.scrollTop = 0
    }
    search.onkeydown = (e) => {
      if (e.key === 'Enter') rows.find((row) => !row.hidden)?.click()
    }
  }
  $('#dismiss').onclick = () => panel.close()
  panel.addEventListener('click', (e) => {
    if (e.target === panel) {
      const r = panel.getBoundingClientRect()
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
        panel.close()
    }
  })
  $('#mini').onclick = openMap
  $('#tour').onclick = () => tour()
  $('#settings').onclick = settings
  $('#time').onclick = () => {
    open('Time of day')
    pickTime()
  }
  $('#sound').onclick = async () => {
    if (!audio) {
      audio = new AudioContext()
      const buffer = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate),
        data = buffer.getChannelData(0)
      let last = 0
      for (let i = 0; i < data.length; i++) {
        last = last * 0.97 + (Math.random() - 0.5) * 0.014
        data[i] = last
      }
      const wind = audio.createBufferSource()
      wind.buffer = buffer
      wind.loop = true
      wind.connect(audio.destination)
      wind.start()
      await audio.resume()
    } else if (audio.state === 'running') await audio.suspend()
    else await audio.resume()
    let on = audio.state === 'running'
    if (on) chime()
    use('#sound', on ? 'volume' : 'mute')
    $('#sound').setAttribute('aria-label', on ? 'Mute sound' : 'Enable sound')
  }

  const edit = $('#edit-look')
  if (edit) {
    edit.disabled = false
    edit.onclick = customize
  }
  let last = performance.now()
  function frame(now) {
    let dt = Math.min(0.07, (now - last) / 1000)
    last = now
    if (automatic) syncClock()
    if (!panel.open) {
      elapsed += dt
      step(dt)
      renderer.render(scene, camera)
    }
    requestAnimationFrame(frame)
  }
  step(0)
  renderer.render(scene, camera)
  loading.hidden = true
  if (window.campusReady) window.campusReady().then(() => requestAnimationFrame(frame))
  else requestAnimationFrame(frame)
}
const crest = new Image()
crest.src = crestUrl
crest
  .decode()
  .then(() => init(crest))
  .catch((e) => {
    $('#arrival')?.remove()
    console.error(e)
    $('#loading p').textContent =
      'Could not load the walk. ' + e.message + ' · This experience requires WebGL 2.'
  })
