// The title: the player's own figure in front of Grant Hall, and the glide from there to the game's camera.
import { ground, stops } from './map.js'
import { dayNumber, levels, load, streakNow } from './daily/rules.js'

// The top of the clock tower, and how far the camera stands from the player.
const tower = { x: -9.35, z: 27.4, top: 41 },
  AWAY = 4.7,
  HEIGHT = 1.05,
  // The camera stands to one side, so the avenue shows behind the player and the tower beside them.
  SIDE = -0.2,
  SECONDS = 1.7

const direction = (x, z) => Math.atan2(tower.x - x, tower.z - z) + SIDE
// The ground around the player and the camera, which passers-by leave free.
export function stage(x, z) {
  const [{ x: px, z: pz }] = stops,
    turn = direction(px, pz),
    dx = x - px,
    dz = z - pz,
    along = dx * Math.sin(turn) + dz * Math.cos(turn),
    side = dx * Math.cos(turn) - dz * Math.sin(turn)
  return Math.abs(side) < 4 && along > -AWAY - 3 && along < 3
}

// Today's challenge on the banner. Reads the save and never changes it.
function today(cfg) {
  const daily = load(cfg.daily, dayNumber(Date.now())),
    streak = streakNow(daily),
    $ = (s) => document.querySelector('#arrival ' + s)
  const played = daily.finished > 0,
    done = Object.values(daily.levels).filter((l) => l.state !== 'playing').length
  $('#about').hidden = played || cfg.visited?.length > 0 || cfg.westVisited?.length > 0 || !!cfg.appearance
  if (!played) return
  const list = $('ul')
  list.hidden = false
  list.innerHTML = Object.entries(levels)
    .map(([key, name]) => {
      const past = ['found', 'missed'].includes(daily.levels[key]?.state)
      return `<li class="${past ? 'done' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m4 13 5 6L20 6"/></svg>${name}<span class="spoken">${past ? ', done' : ', to do'}</span></li>`
    })
    .join('')
  $('#today p').textContent = [
    done === 3 ? 'All three done.' : done ? done + ' of 3 done.' : !streak && 'Three new places to find.',
    streak && streak + '-day streak.',
    streak && !done && 'Play today to keep it.',
  ]
    .filter(Boolean)
    .join(' ')
}

export function titleScreen(cfg, calm) {
  const banner = document.querySelector('#banner'),
    shot = {}
  let minute,
    time = 0,
    left = 0,
    waiting = true
  document.querySelector('#hud').inert = true
  function refresh() {
    const now = Math.floor(Date.now() / 6e4)
    if (now !== minute) today(cfg)
    minute = now
  }
  refresh()

  // Fit the player's feet and the top of the tower into the part of the screen beside or above the banner.
  function compose(x, z, aspect) {
    const beside = aspect > 1,
      from = beside ? (2 * (banner.offsetLeft + banner.offsetWidth)) / innerWidth - 1 : -1,
      // The share of the height that is left, and the lens shift that centres the picture in it.
      tall = beside ? 1 : banner.offsetTop / innerHeight
    shot.shift = (1 - tall) / 2
    const turn = direction(x, z) + (calm.matches ? 0 : 0.02 * Math.sin(time * 0.3))
    shot.x = x - Math.sin(turn) * AWAY
    shot.z = z - Math.cos(turn) * AWAY
    shot.y = ground(x, z) + HEIGHT
    const far = Math.hypot(tower.x - shot.x, tower.z - shot.z),
      up = Math.atan2(ground(tower.x, tower.z) + tower.top - shot.y, far),
      down = Math.atan2(-HEIGHT, AWAY)
    // The tangent of half the field of view that just spans both, with a little room to spare.
    let k = 0.2,
      most = 2
    while (most - k > 0.001) {
      const half = (k + most) / 2
      if (Math.atan(0.94 * half) + Math.atan(0.8 * half) < up - down) k = half
      else most = half
    }
    shot.pitch = up - Math.atan(0.94 * k)
    k /= tall
    shot.fov = (Math.atan(k) * 360) / Math.PI
    const middle = (turn + Math.atan2(tower.x - shot.x, tower.z - shot.z)) / 2
    shot.yaw = middle + Math.atan(((from + 1) / 2) * k * aspect)
    shot.face = turn + Math.PI - 0.32
  }

  return {
    get waiting() {
      return waiting
    },
    // Which way the player stands while the title is up.
    get face() {
      return shot.face
    },
    leave() {
      waiting = false
      if (calm.matches) left = 1
    },
    // Move the camera from the game's view to the title's, or part of the way back. Returns the
    // share of the title that is left, which is 0 once the game has the camera.
    frame(dt, camera, x, z, hurry) {
      time += dt
      if (waiting) {
        refresh()
        compose(x, z, camera.aspect)
      } else left = Math.min(1, left + (dt / SECONDS) * (hurry ? 5 : 1))
      const t = 1 - left * left * left * (left * (left * 6 - 15) + 10),
        mix = (a, b) => a + (b - a) * t,
        { rotation: r, position: p } = camera
      p.set(mix(p.x, shot.x), mix(p.y, shot.y), mix(p.z, shot.z))
      const turn = shot.yaw + Math.PI - r.y
      r.x = mix(r.x, shot.pitch)
      r.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * t
      camera.fov = mix(camera.fov, shot.fov)
      camera.setViewOffset(innerWidth, innerHeight, 0, shot.shift * t * innerHeight, innerWidth, innerHeight)
      if (left === 1) camera.clearViewOffset()
      return t
    },
  }
}
