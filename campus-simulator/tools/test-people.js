// Runs the crowd and traffic for several minutes on both campuses and checks every step.
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const entry = `
import * as T from 'three'
import { architecture } from './src/architecture.js'
import { landscape } from './src/outdoors.js'
import { parking, traffic } from './src/traffic.js'
import { life } from './src/life.js'
import { free, setWest, roads, stops } from './src/map.js'
import { westFree, westRoads } from './src/westPlan.js'
import { streetLife } from './src/people.js'
import { stage } from './src/title.js'
const DT = 1 / 20
function simulate(name, people, cars, open, key, x, z, seconds) {
  const walkers = people.people, street = streetLife(key)
  const fail = {}, worst = { step: 0, turn: 0, overlap: 0, still: 0, held: 0 }
  const note = (k, v) => ((fail[k] ??= []).length < 4 && fail[k].push(v))
  const last = walkers.map((p) => ({ x: p.x, z: p.z, h: p.heading, on: false, ax: p.x, az: p.z, t: 0 }))
  let time = 50, crossings = 0, met = 0, hit = 0, carHit = 0, samples = 0
  const onRoad = new Set()
  function tick(dt, busy) {
    time += dt
    people(time, x, z, busy)
    cars(time, x, z)
    const span = Math.min(dt, 0.1) + 1e-6
    walkers.forEach((p, i) => {
      const l = last[i], d = Math.hypot(p.x - x, p.z - z)
      if (!Number.isFinite(p.x + p.z + p.heading + p.phase)) note('nan', i)
      if (l.on && !p.on && Math.hypot(l.x - x, l.z - z) < 145) note('vanished', [i, d])
      if (!l.on && p.on && d < 145 && l.seen) note('popped', [i, d])
      const recycled = d > 160 && Math.hypot(p.x - l.x, p.z - l.z) > 1
      if (p.on && l.on && p.kind !== 'sit' && !recycled) {
        const step = Math.hypot(p.x - l.x, p.z - l.z) / span / (d > 88 ? 2 : 1)
        const turn = Math.abs(Math.atan2(Math.sin(p.heading - l.h), Math.cos(p.heading - l.h))) / span / (d > 88 ? 2 : 1)
        worst.step = Math.max(worst.step, step)
        worst.turn = Math.max(worst.turn, turn)
        if (step > 5.2) note('jump', [i, p.x, p.z, step])
        if (turn > 3.6) note('flip', [i, turn])
        if (!open(p.x, p.z)) note('blocked', [i, p.x, p.z])
        if (Math.hypot(p.x - l.ax, p.z - l.az) > 1 || p.kind !== 'walk' || d < 4) (l.ax = p.x), (l.az = p.z), (l.t = time)
        worst.still = Math.max(worst.still, time - l.t)
        if (time - l.t > 45) note('stuck', [i, p.x, p.z, p.group.wait, p.group.kerb]), (l.t = time)
        if (p.road === 2 && !onRoad.has(p)) crossings++
        p.road === 2 ? onRoad.add(p) : onRoad.delete(p)
      } else (l.ax = p.x), (l.az = p.z), (l.t = time)
      l.x = p.x; l.z = p.z; l.h = p.heading; l.on = p.on; l.seen = true
    })
    for (let i = 0; i < street.count; i++) {
      const w = street.walkers[i]
      for (const c of street.cars) if (c.on) {
        const u = w.x - c.x, v = w.z - c.z
        if (Math.abs(u * c.dx + v * c.dz) < 2.25 && Math.abs(v * c.dx - u * c.dz) < 0.95) { carHit++; note('car', [walkers.indexOf(w), c.speed, w.ghost, w.v, u * c.dx + v * c.dz, v * c.dx - u * c.dz]) }
        worst.held = Math.max(worst.held, c.held)
      }
    }
    if (samples++ % 15 === 0) for (const p of walkers) if (p.on && p.kind !== 'sit' && Math.hypot(p.x - x, p.z - z) < 100)
      for (const q of walkers) if (q !== p && q.on && q.kind !== 'sit') {
        const d = Math.hypot(p.x - q.x, p.z - q.z)
        if (d < 1) met++
        if (d < 0.25) hit++
      }
  }
  const t = performance.now()
  for (let i = 0; i < seconds / DT; i++) tick(DT)
  const cost = (performance.now() - t) / (seconds / DT)
  const full = walkers.filter((p) => p.on).length
  // A long pause in a background tab must not throw anybody across campus.
  tick(9); tick(0); tick(0.07)
  // Stand in the way of people walking past: they keep clear and still get by.
  let closest = 9, passed = 0, tried = 0
  for (let n = 0; n < 5; n++) {
    const p = walkers.find((p) => p.kind === 'walk' && p.on && !p.road && p.v > 0.9 && p === p.group.members[0] && Math.hypot(p.x - x, p.z - z) < 34)
    if (!p) continue
    x = p.x + Math.sin(p.heading) * 3.2
    z = p.z + Math.cos(p.heading) * 3.2
    const from = { x: p.x, z: p.z }
    tried++
    let away = 0
    for (let i = 0; i < 12 / DT; i++) {
      tick(DT)
      closest = Math.min(closest, Math.hypot(p.x - x, p.z - z))
      away = Math.max(away, Math.hypot(p.x - from.x, p.z - from.z))
    }
    if (away > 5) passed++
  }
  for (let i = 0; i < 60 / DT; i++) tick(DT, 0.25)
  const quiet = walkers.filter((p) => p.on).length
  return { name, fail, worst, crossings, met, hit, carHit, closest, tried, passed, full, quiet, cost }
}
// While the title is up nobody comes near the player or the camera. After Play the way is open again.
function title() {
  const [{ x, z }] = stops, people = life(new T.Scene(), roads, free, stage)
  const count = (from, seconds) => {
    let close = 0, about = 0
    for (let t = 0; t < seconds; t += DT) {
      people(from + t, x, z)
      for (const p of people.people) if (p.on && p.kind === 'walk') {
        const d = Math.hypot(p.x - x, p.z - z)
        if (d < 3.5) close++
        if (d < 40) about++
      }
    }
    return { close, about: about / (seconds / DT) }
  }
  const before = count(50, 120)
  people.reopen()
  return { before, after: count(170, 180) }
}
window.title = title
const scene = new T.Scene()
architecture(scene, document.createElement('canvas'))
parking(scene)
landscape(scene)
const began = performance.now()
const main = life(scene)
const setup = performance.now() - began
const cars = traffic(scene)
const west = life(scene, westRoads, westFree), westCars = traffic(scene, westRoads)
window.runs = [
  () => simulate('main', main, cars, free, roads, -29.4, -33.5, 120),
  () => simulate('union', main, cars, free, roads, -33, -200, 80),
  () => (setWest(true), simulate('west', west, westCars, westFree, westRoads, -20, 100, 100)),
]
window.setup = setup
`
const { outputFiles } = await build({
  stdin: { contents: entry, resolveDir: process.cwd() },
  bundle: true,
  write: false,
  format: 'iife',
  define: { LOCAL_ROOM: 'true' },
})
mkdirSync('.cache', { recursive: true })
writeFileSync(
  '.cache/people.html',
  '<!doctype html><meta charset="utf-8"><script>' +
    outputFiles[0].text.replaceAll('</script', '<\\/script') +
    '</script>',
)
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(new URL('../.cache/people.html', import.meta.url).href, { timeout: 60000 })
  console.log('Setup', await page.evaluate(() => Math.round(window.setup)), 'ms')
  for (let i = 0; i < 3; i++) {
    const r = await page.evaluate((i) => window.runs[i](), i)
    console.log(JSON.stringify(r))
    assert.deepEqual(r.fail, {}, r.name)
    assert(r.crossings > 3, 'Nobody crossed a street')
    assert.equal(r.carHit, 0, 'A car ran into a pedestrian')
    assert(r.worst.held < 30, 'Traffic is stuck behind pedestrians')
    assert(r.closest > 0.4, 'Someone walked through the player')
    assert(r.passed >= r.tried - 1, 'The player blocked the path for good')
    assert(r.quiet < r.full * 0.8, 'Quiet hours should thin the crowd')
  }
  const { before, after } = await page.evaluate(() => window.title())
  console.log(JSON.stringify({ before, after }))
  assert.equal(before.close, 0, 'Someone walked up to the player on the title screen')
  assert(before.about > 5, 'The title screen is deserted')
  assert(after.close > 0, 'The way past the start stayed closed')
  console.log('Pedestrians, crossings and yielding passed')
} finally {
  await browser.close()
}
