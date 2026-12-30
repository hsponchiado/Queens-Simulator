// The small things that make the campus feel lived in, brought together for the game.
import { onWest, extra, setWest, stops } from './map.js'
import { festive, isFestive, spruces } from './festive.js'
import { kingstonDate } from './kingston.js'
import { critters, settle, steam } from './critters.js'
import { furnish, refill } from './props.js'
import { westExtra, westStops } from './westPlan.js'

// Call once per campus after its trees stand and before its crowd looks for a way through.
export function dress(scene, west, trees) {
  const places = west ? [...westStops, ...westExtra] : [...stops, ...extra]
  // West Campus is built while the map is open, before the player leaves the main one.
  const here = onWest
  setWest(west)
  const props = furnish(scene, west, places, spruces[Number(west)])
  settle(west, places, trees, props.taken)
  if (isFestive(kingstonDate(Date.now()))) festive(scene, west, trees, places)
  setWest(here)
  return props
}
// scene holds what moves on both campuses.
export function smallLife(scene) {
  const animals = critters(scene),
    vapour = steam(scene, scene.fog.color)
  let lastX = Infinity,
    lastZ = Infinity,
    shown
  let speed = 0,
    px = 0,
    pz = 0
  return (dt, time, x, z, quality, season, rain) => {
    const state = [onWest, quality, season].join()
    if (state !== shown || Math.hypot(x - lastX, z - lastZ) > 6) {
      refill(x, z, onWest, quality)
      shown = state
      lastX = x
      lastZ = z
    }
    const step = Math.hypot(x - px, z - pz) / Math.max(dt, 0.001)
    // Travel by map is not a sprint.
    if (step < 80) speed += (step - speed) * Math.min(1, dt * 5)
    px = x
    pz = z
    animals(dt, time, x, z, rain, speed)
    vapour(time, x, z, quality >= 1)
  }
}
