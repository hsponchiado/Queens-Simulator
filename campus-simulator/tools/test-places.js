// Check the places of the daily hunt: node tools/test-places.js
// ponytail: plain Node knows buildings, water and stands, but not trees, lamps or parked cars, which
// only exist once the scene is built. Look at the pictures too after adding or moving a place.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { judge } from '../src/daily/rules.js'
import { free, setWest, stops } from '../src/map.js'
import { westStops } from '../src/westPlan.js'

// Words that say what kind of place it is, not which one.
const plain = /^(hall|house|building|centre|library|field|stadium|tower|avenue|street|university|queen’s)$/
const words = (s) => s.toLowerCase().split(/[^\p{L}’]+/u)

let bad = 0
for (const level of ['easy', 'medium', 'hard']) {
  const file = new URL(`../src/daily/${level}.js`, import.meta.url)
  if (!existsSync(file)) {
    console.log(`${level}: no file, skipped`)
    continue
  }
  const { default: places } = await import(file)
  assert(places.length >= 60, `${level}: only ${places.length} places`)
  const views = new Set()
  places.forEach((p, i) => {
    const check = (ok, why) => ok || (bad++, console.error(`${level} ${i + 1} ${p.name}: ${why}`))
    const point = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)
    check(typeof p.name === 'string' && p.name.trim(), 'no name')
    check(typeof p.west === 'boolean', 'west must be true or false')
    check(point(p.eye) && point(p.to), 'eye and to must be three numbers')
    if (!point(p.eye) || !point(p.to)) return
    check(p.fov >= 10 && p.fov <= 75, `fov ${p.fov}`)
    check(p.near >= 10 && p.near <= 60, `near ${p.near}`)
    setWest(p.west)
    check(free(p.eye[0], p.eye[2]), 'nobody can stand at eye')
    const start = (p.west ? westStops : stops)[0]
    check(judge(p, start.x, start.z, p.west), 'found without moving from the start')
    const view = [p.west, ...p.eye.map(Math.round), ...p.to.map(Math.round)].join()
    check(!views.has(view), 'same view twice')
    views.add(view)
    check(
      typeof p.fact === 'string' && p.fact.length >= 30 && p.fact.length <= 200,
      `fact length ${p.fact?.length}`,
    )
    if (level !== 'easy') return check(!('hint' in p), 'only Easy has hints')
    check(
      typeof p.hint === 'string' && p.hint.length >= 20 && p.hint.length <= 140,
      `hint length ${p.hint?.length}`,
    )
    const told = words(p.name).filter(
      (w) => w.length > 3 && !plain.test(w) && words(p.hint ?? '').includes(w),
    )
    check(!told.length, `the hint says "${told}"`)
  })
  console.log(`${level}: ${places.length} places checked`)
}
assert.equal(bad, 0, `${bad} problems`)
console.log('Places are fine.')
