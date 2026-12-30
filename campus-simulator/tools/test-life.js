// Places the props, birds and holiday lights on both campuses and checks that they keep out of the way.
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
const entry = `
import * as T from 'three'
import { architecture } from './src/architecture.js'
import { landscape } from './src/outdoors.js'
import { buildWest } from './src/west.js'
import { dress, smallLife } from './src/smallLife.js'
import { isFestive, spruces } from './src/festive.js'
import { atPost } from './src/night.js'
import { night } from './src/foliage.js'
import { pavements } from './src/life.js'
import { walkways } from './src/walkways.js'
import { surveys, STREET, WALK } from './src/paving.js'
import { extra, free, mainFree, roads, setWest, stops } from './src/map.js'
import { lowObstacles, westExtra, westFree, westRoads, westStops } from './src/westPlan.js'
// Shortly before Christmas, with everything on show.
Date.now = () => Date.UTC(2026, 11, 20, 18)
const graph = (paths, extras, open) => JSON.stringify(walkways(paths, extras, [], open).edges)
const main = new T.Scene(), west = new T.Group(), moving = new T.Scene()
moving.fog = new T.FogExp2(0xffffff, 0.006)
architecture(main, document.createElement('canvas'))
const trees = landscape(main)
const before = graph(roads, pavements, mainFree)
const props = dress(main, false, trees)
const out = { counts: {}, bad: [] }
for (const [k, list] of Object.entries(props)) if (k !== 'taken') {
  out.counts[k] = list.length
  if (k === 'mums') continue
  for (const { x, z } of list) {
    if (atPost(false, x, z)) out.bad.push([k, x, z, 'on a lamp'])
    if (k !== 'bikes' && mainFree(x, z)) out.bad.push([k, x, z, 'no collision'])
    if (surveys[0].at(x, z, WALK) > 0 || surveys[0].at(x, z, STREET) > 0) out.bad.push([k, x, z, 'on paving'])
  }
}
out.mainPaths = before === graph(roads, pavements, mainFree)
buildWest(west)
const crossed = graph(westRoads, [], westFree), low = lowObstacles.splice(0)
out.westPaths = low.length > 10 && crossed === graph(westRoads, [], westFree)
lowObstacles.push(...low)
// No lamp may stand inside the decorated trees.
spruces.forEach(([x, z], i) => {
  for (let a = 0; a < 6.3; a += 0.4)
    for (const r of [0, 0.6, 1.2, 1.8])
      if (atPost(!!i, x + r * Math.cos(a), z + r * Math.sin(a))) return out.bad.push(['lamp in spruce', i])
})
for (const p of [...stops, ...extra]) if (!mainFree(p.x, p.z)) out.bad.push(p.name)
for (const p of [...westStops, ...westExtra]) if (!westFree(p.x, p.z)) out.bad.push(p.name)
out.dates = [[11, 30], [12, 1], [12, 31], [1, 6], [1, 7], [7, 1]].map(([month, day]) => isFestive({ month, day }))
// Birds settle, fly off from a player who walks up, and stay away in the rain and at night.
const animate = smallLife(moving), birds = moving.children.find((m) => m.geometry.attributes.pose)
let time = 0
const run = (seconds, x, z, rain = 0) => {
  let highest = 0
  for (let i = 0; i < seconds * 20; i++) {
    animate(0.05, (time += 0.05), x, z, 1.25, 1, rain)
    for (let j = 0; j < birds.count; j++) {
      const y = birds.instanceMatrix.array[16 * j + 13]
      if (!Number.isFinite(y)) out.bad.push('Lost bird')
      if (y < 18) highest = Math.max(highest, y)
    }
  }
  return highest
}
const [x, z] = [stops[0].x, stops[0].z]
run(0.5, x, z)
const at = birds.instanceMatrix.array
out.resting = birds.count
const [bx, bz] = [at[12], at[14]]
out.flight = run(2, bx, bz)
out.rain = (run(30, x, z, 1), birds.count)
out.back = (run(40, x, z), birds.count)
night.value = 1
out.night = (run(30, x, z), birds.count)
window.out = out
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
  '.cache/life.html',
  '<!doctype html><meta charset="utf-8"><script>' +
    outputFiles[0].text.replaceAll('</script', '<\\/script') +
    '</script>',
)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.goto(new URL('../.cache/life.html', import.meta.url).href, { timeout: 60000 })
  const out = await page.evaluate(() => window.out)
  console.log(JSON.stringify(out))
  assert.deepEqual(out.bad, [])
  assert(out.counts.beds > 100 && out.counts.racks > 10 && out.counts.bins > 10)
  assert(out.mainPaths && out.westPaths, 'A prop stands in the way of pedestrians')
  assert.deepEqual(out.dates, [false, true, true, true, false, false])
  assert(out.resting > 3 && out.flight > 3, 'Birds should fly off')
  assert.equal(out.rain, 0)
  assert(out.back > 0)
  assert.equal(out.night, 0)
  console.log('Props, animals and holiday dates passed')
} finally {
  await browser.close()
}
