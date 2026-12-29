import { onWest } from './map.js'
import { westStops, westExtra, footprints } from './westPlan.js'
import { stack } from './services.js'
import { academicSpec } from './academic.js'
import { residenceSpec } from './residences.js'
import { free, ground, clamp, buildings, stops, extra } from './map.js'

// Clearance envelopes cover roofs and stepped façades, widening the approach
// slightly so the camera rises before reaching an obstruction.
const roofs = buildings.map(([name, height, p]) => {
  const xs = p.map((a) => a[0]),
    zs = p.map((a) => a[1]),
    x0 = Math.min(...xs),
    z0 = Math.min(...zs),
    x1 = Math.max(...xs),
    z1 = Math.max(...zs)
  const residence = residenceSpec(name, (x0 + x1) / 2, (z0 + z1) / 2, height)
  const top = Math.max(
    (residence?.height ?? academicSpec(name, height)?.height ?? height) + 7,
    name === 'Grant Hall' ? 42 : /Goodwin|Walter Light|Victoria Hall/.test(name) ? 33 : 24,
  )
  return { x0, x1, z0, z1, top: top + ground((x0 + x1) / 2, (z0 + z1) / 2) }
})
// The lakeside chimney rises well above the roof of the boiler house.
roofs.push({
  x0: stack.x - 4,
  x1: stack.x + 4,
  z0: stack.z - 4,
  z1: stack.z + 4,
  top: ground(stack.x, stack.z) + stack.h + 3,
})
const westRoofs = footprints.map(([p, top]) => ({
  x0: Math.min(...p.map((q) => q[0])),
  x1: Math.max(...p.map((q) => q[0])),
  z0: Math.min(...p.map((q) => q[1])),
  z1: Math.max(...p.map((q) => q[1])),
  top: top + 4,
}))
export function clearance(x, z) {
  let y = ground(x, z) + 16
  for (let roof of onWest ? westRoofs : roofs) {
    const d = Math.max(0, roof.x0 - x, x - roof.x1, roof.z0 - z, z - roof.z1)
    if (d < 70) y = Math.max(y, roof.top + 3 - Math.max(0, d - 5) * 0.85)
  }
  return y
}

export function landing(x, z) {
  if (free(x, z)) return [x, z]
  // Ring search handles both buildings and the shoreline. Prefer a clear
  // patch with room to move in any direction.
  for (let r = 1; r <= 230; r += 1) {
    for (let i = 0; i < 64; i++) {
      const a = (i * Math.PI) / 32,
        u = x + r * Math.cos(a),
        v = z + r * Math.sin(a)
      if (free(u, v) && free(u + 0.9, v) && free(u - 0.9, v) && free(u, v + 0.9) && free(u, v - 0.9))
        return [u, v]
    }
  }
  return [-29.4, -33.5]
}

export function flightControls(toggle) {
  const el = (s) => document.querySelector(s)
  const destinations = [...stops, ...extra]
  const where = el('.where')
  const button = el('#fly'),
    alt = el('#altitude')
  let rise = 0,
    height = 55,
    active = false,
    previous = 0
  button.onclick = toggle
  for (const [id, dir] of [
    ['#up', 1],
    ['#down', -1],
  ]) {
    const b = el(id)
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId)
      rise = dir
    }
    b.onlostpointercapture = () => {
      if (rise === dir) rise = 0
    }
  }
  return {
    get active() {
      return active
    },
    reset() {
      rise = 0
    },
    set(on) {
      active = on
      rise = 0
      if (!on) where.textContent = onWest ? 'West Campus' : 'Kingston, Ontario'
      el('#hud').classList.toggle('airborne', on)
      el('#climb').hidden = !on
      button.setAttribute('aria-pressed', String(on))
      button.title = on ? 'Land on open ground (F)' : 'Fly over campus (F)'
      el('#fly span').textContent = on ? 'Land' : 'Fly'
      el('#run').textContent = on ? 'Boost' : 'Run'
    },
    wheel(delta) {
      height = clamp(height - delta * 0.05, 16, 160)
    },
    update(x, z, dt, down) {
      const dir = clamp(rise + down('KeyE') + down('Space') - down('KeyQ'), -1, 1)
      height = clamp(height + dir * dt * 32, 16, 160)
      const y = Math.max(ground(x, z) + height, clearance(x, z))
      let closest,
        limit = 85 ** 2
      for (const place of onWest ? [...westStops, ...westExtra] : destinations) {
        const d = (place.tx - x) ** 2 + (place.tz - z) ** 2
        if (d < limit) {
          limit = d
          closest = place
        }
      }
      const label = closest ? 'Near ' + closest.name : 'Kingston, Ontario'
      if (where.textContent !== label) where.textContent = label
      const display = Math.round(y - ground(x, z))
      if (display !== previous) {
        alt.textContent = display + ' m'
        previous = display
      }
      return y
    },
  }
}
