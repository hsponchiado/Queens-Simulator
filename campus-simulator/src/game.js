import { snowFight } from './snowFight.js'
import {
  LANDING_SPEED,
  SLIDE_SPEED,
  EYE,
  CROUCH_DROP,
  insideArena,
  coverAt,
  world,
  tindall,
} from './snowRules.js'
import musicUrl from './welcome.mp3'
import { joinRoom } from './room.js'
import { closet } from './closet.js'
import { kingstonTime, labelMinutes, campusBusy, isWinter } from './kingston.js'
import { weather, autoWeather, conditions } from './weather.js'
import { sound, paved } from './sound.js'
import { post } from './post.js'
import { haze } from './haze.js'
import { follower } from './camera.js'
import { stage, titleScreen } from './title.js'
import { buildWest, westMap } from './west.js'
import { westStops, westExtra, westEnd, westFree } from './westPlan.js'
import { mainFree, onWest, setWest } from './map.js'
import crestUrl from './queens-crest.png'
import { parking, traffic } from './traffic.js'
import { flightControls, landing } from './flight.js'
import { vicPit } from './vicPit.js'
import { life } from './life.js'
import * as T from 'three'
import { architecture } from './architecture.js'
import { lampPosts, nightfall } from './night.js'
import { landscape, sky } from './outdoors.js'
import { foliage, followSun } from './foliage.js'
import { bare, snow as snowCover } from './winter.js'
import { pavingDetail } from './paving.js'
import { footprints, rustle } from './underfoot.js'
import { dress, smallLife } from './smallLife.js'
import { stops as mainStops, extra, ground, blocked, free, clamp, canvas, drawMap, mapPin } from './map.js'
import { reflectSky, soak, wetness } from './shine.js'
import { walker } from './walker.js'
import { daily } from './daily.js'
import { award } from './rewards.js'
import { countVisit } from './visits.js'
const $ = (s) => document.querySelector(s)
const use = (s, id) => $(s + ' use').setAttribute('href', '#' + id)
const loading = $('#loading'),
  view = $('#view'),
  panel = $('#panel'),
  contents = $('#contents')
let stops = mainStops
const cfg = {
  westVisited: [],
  markers: true,
  shadows: true,
  quality: 1.25,
  weather: 'Auto',
  season: 'Auto',
  visited: [],
}
try {
  Object.assign(cfg, JSON.parse(localStorage.getItem('queensWalkV1') || '{}'))
} catch {}
// Discard the saved fixed preset from older builds.
delete cfg.time
const HAZE = 0.0042
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const visited = () => (onWest ? cfg.westVisited : cfg.visited)
function save() {
  try {
    localStorage.setItem('queensWalkV1', JSON.stringify(cfg))
  } catch {}
}
countVisit(cfg, save)
// Until the camera is behind the player. The --local-flight build has no title.
let title = window.campusReady && titleScreen(cfg, calm)
function init(crest) {
  const renderer = new T.WebGLRenderer({
    canvas: view,
    depth: false,
    antialias: false, // post.js draws the scene to its own antialiased buffer.
    powerPreference: 'high-performance',
  })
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
  Object.assign(sun.shadow.camera, {
    left: -60,
    right: 60,
    top: 60,
    bottom: -60,
    near: 0.5,
    far: 245,
  })
  sun.shadow.bias = -0.00018
  sun.shadow.normalBias = 0.045
  scene.fog = new T.FogExp2(0xffefd3, HAZE)
  const picture = post(renderer, scene, camera)
  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, cfg.quality, 2100 / innerWidth))
    renderer.setSize(innerWidth, innerHeight, false)
    picture.resize(cfg.quality)
    camera.aspect = innerWidth / innerHeight
    camera.updateProjectionMatrix()
  }
  addEventListener('resize', resize)
  resize()
  const main = new T.Group(),
    west = new T.Group()
  scene.add(main, west)
  let campus
  const { light: changeLights, setClock } = architecture(main, crest)
  const atmosphere = weather(scene, { ambient, sun, skyMat })
  reflectSky(skyMat.uniforms)
  parking(main)
  dress(main, false, landscape(main))
  const tread = footprints(scene),
    animateSmallLife = smallLife(scene)
  const player = walker(scene, cfg.appearance),
    customize = closet(cfg, player, save),
    // Nobody's way leads past the title's camera until the game starts.
    animatePeople = life(main, undefined, undefined, title && stage),
    animatePit = vicPit(main),
    animateTraffic = traffic(main),
    animate = (time, x, z) => {
      animatePeople(time, x, z, busy)
      animatePit(time, x, z, period === 3)
      animateTraffic(time, x, z)
    }
  // Label, clock, zenith, horizon, sun, strength, sky light, strength, bounced light, lit cloud, cloud shade.
  const times = [
    ['Morning', '8:00 AM', 0x4f9fe6, 0xffe2b8, 0xffd9a3, 2.8, 0xdce6ff, 1.55, 0xd9c9b6, 0xfff6e6, 0xb7bcd8],
    ['Afternoon', '2:30 PM', 0x2478d6, 0xdcebf2, 0xffefd2, 2.9, 0xdbe6ff, 1.55, 0xd8cfbf, 0xffffff, 0x9db4d6],
    ['Sunset', '6:15 PM', 0x4c5fb8, 0xffb070, 0xffa057, 3.7, 0xbcb8ee, 1.35, 0xd6a088, 0xffd8b0, 0x9478b4],
    ['Night', '9:00 PM', 0x060f30, 0x2c3e6b, 0xa9c0ff, 0.85, 0x7f96e0, 0.95, 0x5c5c96, 0x5a6b9c, 0x1f2b52],
  ]
  const sunHeight = () => [44, 77, 26, 78][period]
  let period, lastMinute
  let automatic = true
  function syncClock() {
    const now = Date.now()
    const minute = Math.floor(now / 60000)
    if (minute === lastMinute) return
    lastMinute = minute
    const current = kingstonTime(now)
    if (current.period !== period) light(current.period)
    showTime(current.label)
  }
  let condition,
    settled = false,
    airMinute,
    busy = 0
  function showTime(label) {
    $('#time span').textContent = label
    setClock(labelMinutes(label))
    syncAir(true)
  }
  // Weather follows the real Kingston date even when the player picks a preset hour.
  function syncAir(force = false) {
    const now = Date.now(),
      minute = Math.floor(now / 60000)
    if (minute === airMinute && !force) return
    airMinute = minute
    condition = conditions.includes(cfg.weather) ? cfg.weather : autoWeather(now)
    atmosphere.set(condition)
    bare.value = Number(cfg.season === 'Auto' ? isWinter(now) : cfg.season === 'Winter')
    // Settle in at once on arrival, then drift in and out.
    if (!settled) snowCover.value = snowDepth()
    settled = true
    const crowd = campusBusy(now, automatic ? undefined : labelMinutes(times[period][1]))
    busy = crowd * { Clear: 1, Cloudy: 1, Rain: 0.65, Snow: 0.75 }[condition]
    const clear = condition === 'Clear'
    use('#time', clear ? (period === 3 ? 'moon' : 'sun') : condition.toLowerCase())
    $('#time small').textContent = condition
    $('#time').setAttribute(
      'aria-label',
      'Change time and weather. ' + $('#time span').textContent + ', ' + condition,
    )
  }
  const snowDepth = () => Number(bare.value || condition === 'Snow')
  function light(id) {
    period = id
    changeLights(id)
    nightfall(id)
    campus?.light(id)
    picture.look(id)
    const [, label, top, fog, k, p, h, l, bounce, cloud, shade] = times[id]
    $('#time span').textContent = label
    use('#time', id === 3 ? 'moon' : 'sun')
    skyMat.uniforms.zenith.value.set(top)
    skyMat.uniforms.horizon.value.set(fog)
    skyMat.uniforms.sunColor.value.set(k)
    skyMat.uniforms.sunDir.value.set(-79, sunHeight(), -44).normalize()
    skyMat.uniforms.cloudColor.value.set(cloud)
    skyMat.uniforms.cloudShade.value.set(shade)
    skyMat.uniforms.night.value = id === 3 ? 1 : 0
    scene.fog.color.set(fog)
    ambient.color.set(h)
    ambient.intensity = l
    sun.color.set(k)
    sun.intensity = p
    ambient.groundColor.set(bounce)
    atmosphere.capture()
    showTime(label)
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
  let network, fight, savedPitch, localId, spread
  let riding = false
  let airTime = 0,
    crouch = 0,
    pace = 3.55,
    momentum = 0,
    landingWindow = 0,
    jumpBuffer = 0,
    turning = 0
  // Walls, trees and the snow forts stop the camera.
  const chase = follower((u, v, r) => blocked(u, v, r) || (fight && !onWest && coverAt(u, v, 0.15) > 1.4))
  const jumpButton = $('#jump')
  function takeOff() {
    if (airTime && airTime < 0.13 && fight?.active) jumpBuffer = 0.13
    if (airTime || flight.active || panel.open) return
    airTime = riding ? 0.49 : 0.72
    jumpButton.setAttribute('aria-disabled', 'true')
  }
  function land() {
    airTime = 0
    jumpButton.removeAttribute('aria-disabled')
  }
  jumpButton.onclick = takeOff
  const bike = $('#bike')
  function setBike(on) {
    if (airTime) return
    riding = on
    bike.setAttribute('aria-pressed', String(on))
    bike.querySelector('span').textContent = on ? 'Get off' : 'Bike'
    bike.title = on ? 'Get off bike (E)' : 'Ride bike (E)'
    $('#run').textContent = on ? 'Sprint' : 'Run'
    bike.blur()
  }
  bike.onclick = () => {
    if (!flight.active && !panel.open) setBike(!riding)
  }
  function toggleFlight() {
    if (panel.open || hunt.playing) return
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
    fight?.leave()
    spread = null
    crouch = momentum = landingWindow = jumpBuffer = 0
    pace = 3.55
    x = s.x
    z = s.z
    // Stagger map arrivals so players can see each other on entry.
    if (localId && s.name === 'Tindall Field') {
      const [a, b] = world(
        [0, -2.5, 2.5, -5, 5][(localId - 1) % 5],
        -19 - 2.8 * Math.floor((localId - 1) / 5),
      )
      if (free(a, b)) {
        x = a
        z = b
      }
    }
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
  // West Campus stays unbuilt until someone asks for it.
  function raiseWest() {
    if (campus) return
    west.visible = false
    campus = buildWest(west)
    campus.light(period)
    westAtlas = canvas(2304, (c) => {
      c.scale(1.92, 1.92)
      c.translate(600, 600)
      westMap(c)
    })
  }
  function switchCampus(next) {
    if (next === onWest) return
    setWest(next)
    nightfall(period)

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
    for (let s of hunt.playing ? [] : stops) {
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
    toastTimer
  function toast(t, clothes = false) {
    $('#toast').textContent = t
    if (clothes) button($('#toast'), 'Try it on', wardrobe, true)
    $('#toast').classList.add('on')
    clearTimeout(toastTimer)
    toastTimer = setTimeout(
      () => $('#toast').classList.remove('on'),
      Math.max(2600, t.length * 70, clothes * 9000),
    )
  }
  function wardrobe() {
    reset()
    customize()
  }
  // Hand out newly earned clothes and say which.
  function reward() {
    const won = award(cfg).map((item) => item.name)
    if (won.length) save()
    return won.length ? 'New to wear: ' + won.join(', ') : ''
  }
  const mark = $('#marker'),
    project = new T.Vector3()
  function marker() {
    const s = goal
    if (!s || !cfg.markers || hunt.playing || title) {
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
    $('#tour span').textContent = visited().length + ' / ' + stops.length
  }
  updateHud()
  function checkTour() {
    if (hunt.playing) return
    for (let s of stops) {
      if (Math.hypot(s.tx - x, s.tz - z) > 12 || visited().includes(s.id)) continue
      visited().push(s.id)
      save()
      updateHud()
      chime()
      if (goal === s || !goal || visited().length === stops.length)
        goal = stops.find((t) => !visited().includes(t.id))
      const news = reward()
      toast(
        (goal
          ? s.name + ' visited · ' + visited().length + ' of ' + stops.length
          : 'Tour complete! All landmarks visited.') + (news && ' ' + news),
        !!news,
      )
    }
  }
  function chime() {
    if (music.paused) return
    const audio = ambientSound.context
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
    jumpBuffer = momentum = landingWindow = 0
    flight.reset()
    drag = null
    joy = null
    touchX = touchY = 0
    $('#joy div').style.transform = ''
  }
  addEventListener('blur', reset)
  view.onpointerdown = (e) => {
    if (fight?.active && e.pointerType !== 'touch') {
      if (e.button === 0 || e.button === 2) fight.action(e.button === 0)
      return
    }
    drag = e.pointerId
    view.setPointerCapture(e.pointerId)
  }
  function aim(e) {
    yaw -= e.movementX * 0.003
    pitch = clamp(pitch - e.movementY * 0.003, -1.32, 1.32)
  }
  view.onmousemove = (e) => {
    if (fight?.active && document.pointerLockElement === view) aim(e)
  }
  view.onpointermove = (e) => {
    if (fight?.active && e.pointerType !== 'touch') {
      if (document.pointerLockElement !== view) aim(e)
    } else if (drag === e.pointerId) {
      yaw += e.movementX * 0.005
      pitch = clamp(pitch + e.movementY * 0.004, flight.active ? -1.53 : -0.94, flight.active ? 0.08 : 0.85)
    }
  }
  view.onlostpointercapture = () => (drag = null)
  view.onwheel = (e) => {
    if (fight?.active) return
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
    if ($('#hud').inert || $('#closet').open || (LOCAL_ROOM && $('#campusChat')?.open)) return
    if (e.target instanceof HTMLInputElement && e.target.type === 'search') return
    if (e.key.toLowerCase() === 'm' && !e.repeat && !e.metaKey && !e.ctrlKey) {
      panel.open ? panel.close() : openMap()
      return
    }
    if (panel.open || e.metaKey || e.ctrlKey || e.altKey) return
    if (fight && e.code === 'KeyF') {
      if (!e.repeat && !hunt.playing) fight.enter()
      return
    }
    if (fight?.active && e.key === 'Escape') {
      e.preventDefault()
      fight.leave()
      return
    }
    if (fight?.active && e.code === 'KeyE') return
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
  function canMove(a, b) {
    if (fight?.active && !insideArena(a, b)) return false
    return free(a, b) && (!fight || onWest || !coverAt(a, b, 0.38))
  }
  function step(dt) {
    const down = (k) => Number(keys.has(k))
    let f = down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown') + touchY
    let r = down('KeyD') - down('KeyA') + touchX
    turning = T.MathUtils.damp(turning, down('ArrowLeft') - down('ArrowRight'), 14, dt)
    yaw += turning * dt * 2
    const run = running || keys.has('ShiftLeft') || keys.has('ShiftRight')
    if (jumpBuffer > 0 && !airTime) {
      jumpBuffer = 0
      takeOff()
    }
    jumpBuffer = Math.max(0, jumpBuffer - dt)
    const low = !riding && !flight.active && !airTime && (keys.has('KeyC') || fight?.ducking)
    // Ease from running into cover and extend the knees on takeoff.
    crouch = T.MathUtils.damp(crouch, low ? 1 : 0, airTime ? 20 : 15, dt)
    if (crouch < 0.001 || crouch > 0.999) crouch = Math.round(crouch)
    // Preserve takeoff speed through the jump. Holding crouch at touchdown
    // upgrades a running jump to a faster slide, capped even on repeated hops.
    const moving = !!(f || r)
    const onFoot = moving && !riding && !flight.active
    landingWindow = Math.max(0, landingWindow - dt)
    if (!onFoot) momentum = landingWindow = 0
    else if (airTime) {
      if (run || pace >= 7) {
        momentum = Math.max(momentum, 8.2, pace)
        landingWindow = 0.18
      }
    } else if (low && (run || momentum || landingWindow || pace >= 7)) {
      momentum = landingWindow || momentum === LANDING_SPEED ? LANDING_SPEED : SLIDE_SPEED
    } else momentum = 0
    const sliding = !!(low && momentum)
    const targetPace = momentum || (run && moving ? 8.2 : 3.55 * (low ? 0.52 : 1))
    pace = T.MathUtils.damp(pace, targetPace, 13, dt)
    const speed =
      ((flight.active ? (run ? 72 : 32) : riding ? (run ? 25 : 12) : pace) * dt) /
      Math.max(1, Math.hypot(f, r))
    let dx = (Math.sin(yaw) * f - Math.cos(yaw) * r) * speed,
      dz = (Math.cos(yaw) * f + Math.sin(yaw) * r) * speed
    // Jog over to a place of one's own among the others who arrived here.
    if (moving) spread = null
    if (spread) {
      const a = spread[0] - x,
        b = spread[1] - z,
        part = calm.matches ? 1 : Math.min(1, (5 * dt) / Math.hypot(a, b))
      dx = a * part
      dz = b * part
      if (part === 1) spread = null
    }
    const ox = x,
      oz = z
    if (flight.active) {
      x = clamp(x + dx, onWest ? -229 : -509, onWest ? 229 : 420)
      z = clamp(z + dz, onWest ? -312 : -453, onWest ? westEnd - 1 : 499)
    } else if (fight?.active) {
      // Resolve each axis along the pitch so strafing slides along angled fort walls.
      const a = Math.cos(tindall.angle),
        b = Math.sin(tindall.angle)
      const du = dx * a + dz * b,
        dv = dz * a - dx * b
      if (canMove(x + a * du, z + b * du)) {
        x += a * du
        z += b * du
      }
      if (canMove(x - b * dv, z + a * dv)) {
        x -= b * dv
        z += a * dv
      }
    } else {
      if (canMove(x + dx, z)) x += dx
      if (canMove(x, z + dz)) z += dz
    }
    let dist = Math.hypot(x - ox, z - oz)
    if (dt && !dist) spread = null
    if (!flight.active && dist > 0.0001) {
      let turn = Math.atan2(dx, dz) - face
      face += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 13)
      checkTour()
    }
    // Look out of the title, then turn round to the campus on the spot.
    let shuffle = 0
    if (title?.waiting) face = title.face
    else if (title && !dist) {
      const turn =
        Math.atan2(Math.sin(yaw - face), Math.cos(yaw - face)) * (calm.matches ? 1 : Math.min(1, dt * 5))
      face += turn
      shuffle = Math.abs(turn) * 0.3
    }
    tread(elapsed, x, z, face, flight.active || airTime ? 0 : dist, riding, 0.34 + pace * 0.06)
    let lift = 0
    if (airTime > 0) {
      const duration = riding ? 0.49 : 0.72
      airTime = Math.max(0, airTime - dt)
      lift = 6.8 * airTime * (duration - airTime)
      if (!airTime) land()
    }
    if (fight?.active) face = yaw
    if (!flight.active) player.move(x, z, face, dist + shuffle, elapsed, run || sliding, riding, lift, crouch)
    snowCover.value = T.MathUtils.damp(snowCover.value, snowDepth(), 0.9, dt)
    if (Math.abs(snowCover.value - snowDepth()) < 0.004) snowCover.value = snowDepth()
    const { rain, snow } = atmosphere.now
    if (!title?.waiting)
      ambientSound.update(
        dt,
        {
          dt,
          dist: flight.active ? 0 : dist,
          run: run || sliding,
          crouch,
          riding,
          airborne: airTime > 0 || flight.active,
          sliding,
          wet: rain,
          surface: () =>
            snow > 0.5 || (LOCAL_ROOM && !onWest && insideArena(x, z))
              ? 'snow'
              : paved(x, z)
                ? 'pavement'
                : snowCover.value > 0.5
                  ? 'snow'
                  : 'grass',
        },
        { rain, snow, busy, birds: period !== 3 && rain + snow < 0.2 },
      )
    network?.(dt, elapsed, x, z, face, run || sliding, riding, lift, cfg.appearance, crouch)
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw),
      y = ground(x, z)
    // Frame the turf on arrival. Ease back to the player's camera on the first input.
    const steering = moving || lift || drag !== null || down('ArrowLeft') || down('ArrowRight')
    if (steering || dist) descending = true
    if (descending) overlook = calm.matches ? 0 : Math.max(0, overlook - dt * 0.84)
    const blend = overlook * overlook * (3 - 2 * overlook)
    const first = flight.active || fight?.active
    const pose = chase(
      dt,
      {
        x,
        z,
        y: flight.active
          ? flight.update(x, z, dt, down)
          : fight?.active
            ? y + lift + EYE - CROUCH_DROP * crouch
            : y + (calm.matches ? 0 : lift * 0.24) + 1.37 - crouch * 0.28 + 9 * blend,
        yaw,
        pitch: pitch - 0.78 * blend,
        zoom,
        extra: 12 * blend,
      },
      { first, calm: calm.matches },
    )
    player.root.visible = pose.out > 1.2
    camera.position.set(pose.x, first ? pose.y : Math.max(ground(pose.x, pose.z) + 0.47, pose.y), pose.z)
    camera.rotation.set(pose.pitch, Math.PI + pose.yaw, 0, 'YXZ')
    camera.fov = (innerHeight > innerWidth ? 74 : 58) + (calm.matches ? 0 : clamp((pace - 3.55) * 0.86, 0, 7))
    if (title) {
      const share = title.frame(dt, camera, x, z, steering)
      player.glow([0, 0, 0.16, 0.6][period] * share)
      if (!share) {
        title = null
        hunt.resume()
      }
    }
    fight?.update(dt, elapsed, x, z, crouch)
    around(dt, x, z, ux * 22, uz * 22)
    mini()
    marker()
  }
  // Bring the world to life around a point. The shadows centre a little ahead of it.
  function around(dt, x, z, ahead, aside, empty = false) {
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    scene.fog.density = flight.active ? 0.0034 : HAZE
    atmosphere.update(dt, LOCAL_ROOM && !onWest && insideArena(x, z))
    haze(skyMat.uniforms)
    soak(dt, atmosphere.now, cfg.quality)
    dome.position.copy(camera.position)
    clouds.rotation.y = elapsed * 0.002
    foliage(elapsed, x, z, cfg.quality)
    pavingDetail(x, z, cfg.quality)
    rustle(x, z, cfg.quality)
    lampPosts(x, z)
    animateSmallLife(dt, elapsed, x, z, cfg.quality, bare.value, atmosphere.now.rain)
    followSun(sun, skyMat.uniforms.sunDir.value, x + ahead, ground(x, z), z + aside)
    if (!onWest && Math.abs(x - lastX) + Math.abs(z - lastZ) > 6) {
      lastX = x
      lastZ = z
      for (let { m, u, v, r } of culled)
        m.visible = (u - x) ** 2 + (v - z) ** 2 < (r + (flight.active ? 120 : 0)) ** 2
    }
    // People and traffic only appear near the player, so an empty campus puts the player far away.
    if (empty) x += 1e6
    if (onWest) campus.animate(elapsed, x, z, busy)
    else animate(elapsed, x, z)
  }
  // A picture of a place on an empty, sunny afternoon. The view is put back and drawn again before
  // the browser shows either frame.
  function photograph({ west: there = false, eye, to, fov }) {
    const home = onWest,
      tracked = goal,
      shown = period,
      cover = snowCover.value,
      wet = wetness.value,
      air = { ...atmosphere.now }
    if (there) raiseWest()
    if (there !== home) switchCampus(there)
    light(1)
    atmosphere.set('Clear')
    // Long enough for any weather to pass.
    atmosphere.update(60, false)
    bare.value = snowCover.value = Number(isWinter(Date.now()))
    wetness.value = 0
    // The same shape for everyone, whatever the size of the window.
    renderer.setPixelRatio(1)
    renderer.setSize(960, 640, false)
    picture.resize(cfg.quality)
    camera.aspect = 1.5
    camera.fov = fov
    camera.position.set(eye[0], ground(eye[0], eye[2]) + eye[1], eye[2])
    camera.lookAt(to[0], ground(to[0], to[2]) + to[1], to[2])
    lastX = Infinity
    const dx = to[0] - eye[0],
      dz = to[2] - eye[2],
      ahead = Math.min(1, 35 / Math.hypot(dx, dz))
    around(0, eye[0], eye[2], dx * ahead, dz * ahead, true)
    // Leave out the player, everyone else, animals and footprints.
    const kept = [main, west, dome, clouds, sun, sun.target, ambient]
    const hidden = scene.children.filter((o) => o.visible && !kept.includes(o))
    for (const o of hidden) o.visible = false
    picture.render()
    const image = canvas(960, (c) => c.drawImage(view, 0, 0), 640)
    for (const o of hidden) o.visible = true
    if (there !== home) switchCampus(home)
    goal = tracked
    light(shown)
    if (automatic) showTime(kingstonTime(Date.now()).label)
    Object.assign(atmosphere.now, air)
    snowCover.value = cover
    wetness.value = wet
    resize()
    lastX = Infinity
    step(0)
    picture.render()
    return image
  }
  function arrive(there) {
    if (there) raiseWest()
    switchCampus(there)
    travelTo(stops[0])
  }
  let aside
  const hunt = daily(cfg, {
    open,
    section,
    button,
    toast,
    save,
    reward,
    wardrobe,
    photograph,
    arrive,
    close: () => panel.close(),
    where: () => [x, z],
    // Keep the tour marker for later.
    begin() {
      if (title) player.glow(0)
      title = null
      camera.clearViewOffset()
      aside = [goal, onWest]
      // Already at the start, or a few steps from it among other players.
      if (onWest || Math.hypot(x - stops[0].x, z - stops[0].z) > 13) arrive(false)
    },
    release() {
      goal = aside[1] === onWest ? aside[0] : stops.find((s) => !visited().includes(s.id))
    },
  })
  function open(title, wide = false) {
    fight?.leave()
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
    section('', 'Weather')
    const skies = section('options')
    for (const name of ['Auto', ...conditions])
      button(
        skies,
        name,
        () => {
          cfg.weather = name
          save()
          syncAir(true)
          panel.close()
        },
        name === cfg.weather,
      )
    section('', 'Season')
    const seasons = section('options')
    for (const name of ['Auto', 'Autumn', 'Winter'])
      button(
        seasons,
        name,
        () => {
          cfg.season = name
          save()
          syncAir(true)
          panel.close()
        },
        name === cfg.season,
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
    const controls = section('controls', '<h3>Controls</h3><dl></dl>')
    const bindings = [
      ['Move', 'W A S D'],
      ['Look around', 'Drag'],
      ['Zoom', 'Scroll'],
      ['Run or sprint', 'Shift'],
      ['Jump', 'Space'],
      ['Hold to crouch', 'C'],
      ['Sprint slide', 'Shift C'],
      ['Bike or dismount', 'E'],
      ['Map', 'M'],
      ['Settings', 'Esc'],
    ]
    if (LOCAL_ROOM)
      bindings.push(
        ['Join at Tindall', 'F'],
        ['Throw snowball', 'Left-click'],
        ['Scoop snow', 'Right-click'],
        ['Leave fight', 'Esc'],
      )
    if (LOCAL_FLIGHT) bindings.push(['Fly or land', 'F'], ['Rise or descend', 'E Q'])
    controls.querySelector('dl').innerHTML = bindings
      .map(
        ([action, keys]) =>
          '<dt>' +
          action +
          '</dt><dd>' +
          keys
            .split(' ')
            .map((key) => '<kbd>' + key + '</kbd>')
            .join('') +
          '</dd>',
      )
      .join('')
    section(
      '',
      '<p>On touchscreens, use the joystick to move and drag to look around. Map travel returns you to walking.</p>',
    )
    if (!hunt.playing) button(contents, 'Return to University Avenue', () => travel(stops[0]))
    section(
      '',
      '<p class="credits">Queen’s Simulator · Unofficial project · Map © OpenStreetMap contributors, ODbL. Elevation from Mapzen terrain tiles. Buildings and paths are approximate.' +
        (HOSTED ? ' Visits are counted anonymously with Vercel Web Analytics.' : '') +
        '</p>',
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
    if (hunt.playing) return toast('The campus map is closed until you finish this level.')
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
    if (preview) raiseWest()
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
            ['UNION ST', 76, 296, -0.34],
            ['HARGREAVES WAY', 95, -171, -1.57],
            ['STADIUM LN', -160, -170, -1.57],
            ['SIR JOHN A. MACDONALD BLVD', 190, -110, -1.57],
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
    open('Time and weather')
    pickTime()
  }
  const edit = $('#edit-look')
  if (edit) {
    edit.disabled = false
    edit.onclick = customize
  }
  let last = performance.now()
  function frame(now) {
    const passed = (now - last) / 1000
    let dt = clamp(passed, 0, 0.07)
    last = now
    if (automatic) syncClock()
    syncAir()
    if (title && $('#closet').open) {
      // The title waits behind the wardrobe.
    } else if (!panel.open) {
      elapsed += dt
      hunt.tick(Math.min(passed, 1))
      step(dt)
      picture.render()
    } else ambientSound.still()
    requestAnimationFrame(frame)
  }
  step(0)
  picture.render()
  loading.hidden = true
  function start() {
    if (LOCAL_ROOM) {
      fight = snowFight(
        main,
        scene,
        camera,
        () => {
          spread = null
          reset()
          land()
          setBike(false)
          savedPitch = pitch
          pitch = 0
          yaw = Math.atan2(tindall.x - x, tindall.z - z)
          overlook = 0
        },
        () => {
          reset()
          pitch = savedPitch
        },
      )
      network = joinRoom(
        scene,
        (id) => {
          localId = id
          if (!onWest && x === stops[0].x && z === stops[0].z) {
            const dx = Math.floor((id - 1) / 5) * 2,
              dz = ((id - 1) % 5) * 3
            if (free(x + dx, z + dz)) {
              spread = [x + dx, z + dz]
            }
          }
        },
        reset,
        fight,
      )
    }
    const news = reward()
    if (news) toast(news, true)
    if (title) {
      title.leave()
      animatePeople.reopen()
    } else hunt.resume()
  }
  if (title) {
    window.campusReady().then(start)
    if (!calm.matches) player.wave()
  } else start()
  requestAnimationFrame(frame)
}
// One player survives the transition from the welcome screen to the campus.
const ambientSound = sound()
const music = document.createElement('audio')
let soundEnabled = true
music.preload = 'auto'
music.loop = true
music.volume = 0.5
music.src = musicUrl
document.body.append(music)
// Autoplay may be pending until a gesture. Only the player can switch sound off.
const soundButtons = document.querySelectorAll('#welcome-sound, #sound')
function updateSound() {
  ambientSound.enable(soundEnabled)
  for (const button of soundButtons) {
    button.querySelector('use').setAttribute('href', soundEnabled ? '#volume' : '#mute')
    button.setAttribute('aria-label', soundEnabled ? 'Mute sound' : 'Enable sound')
    if (button.id === 'welcome-sound')
      button.querySelector('span').textContent = soundEnabled ? 'Mute' : 'Unmute'
  }
}
function playMusic() {
  if (!soundEnabled || !music.paused) return
  music.play().catch((error) => {
    if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') console.warn(error)
  })
}
function retryMusic(event) {
  if (event.target.closest?.('#welcome-sound, #sound') || event.repeat) return
  playMusic()
}
for (const button of soundButtons) {
  button.onclick = () => {
    soundEnabled = !soundEnabled
    if (soundEnabled) playMusic()
    else music.pause()
    updateSound()
  }
}
// Start on arrival, or on the first permitted interaction, including Play.
const gestures = ['pointerdown', 'click', 'keydown']
for (const type of gestures) document.addEventListener(type, retryMusic, true)
music.onplaying = () => {
  for (const type of gestures) document.removeEventListener(type, retryMusic, true)
}
$('#enter')?.addEventListener('click', playMusic)
updateSound()
playMusic()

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
