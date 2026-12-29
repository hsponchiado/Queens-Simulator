// Blades must never land on paths, roads, buildings, pitches, water or the snowball arena.
import { chromium } from 'playwright-core'
import { build } from 'esbuild'
const { outputFiles } = await build({
  stdin: {
    resolveDir: 'src',
    contents: `
import { Scene } from 'three'
import { landscape, sky } from './outdoors.js'
import { buildWest } from './west.js'
import { lawns } from './foliage.js'
import { onTrack } from './fields.js'
import { roads, buildings, land, water, inside, smith } from './map.js'
import { westRoads, footprints, yards, pitches, turned, bowl, bank } from './westPlan.js'
import { insideArena } from './snowRules.js'
sky(new Scene())
landscape(new Scene())
buildWest(new Scene())
const wrong = {}
function grows([main, x, z]) {
  const { lawnMask, size } = lawns[main ? 0 : 1].uniforms
  const { data, width } = lawnMask.value.image
  const at = (v) => Math.floor((v / size.value + 0.5) * width)
  return data[at(z) * width + at(x)] > 0
}
const never = (name, main, x, z) => {
  if (grows([main, x, z])) wrong[name] = (wrong[name] || 0) + 1
}
for (const [main, lines] of [[true, roads], [false, westRoads]])
  for (const [width, line] of lines)
    line.slice(1).forEach(([x, z], i) => {
      const [a, b] = line[i], d = Math.hypot(a - x, b - z)
      for (let t = 0; t <= d; t += 0.5)
        for (const side of [-0.4, 0, 0.4]) {
          const u = x + ((a - x) * t) / d + ((b - z) / d) * side * width
          const v = z + ((b - z) * t) / d - ((a - x) / d) * side * width
          if (Math.abs(u) < (main ? 599 : 351) && Math.abs(v) < (main ? 599 : 351)) never('road', main, u, v)
        }
    })
let green = 0, total = 0
const stadium = turned(bowl.x, bowl.z, 2 * (bowl.halfWidth + bank), 2 * (bowl.halfLength + bank))
const firmWest = [...footprints.map(([p]) => p), ...yards, ...pitches.map((p) => turned(...p)), stadium]
const firm = {
  arena: insideArena,
  track: onTrack,
  water: (x, z) => inside(x, z, water),
  'lot, plaza or pitch': (x, z) => land.some(([, p]) => inside(x, z, p)),
  building: (x, z) => buildings.some(([, , p]) => inside(x, z, p)),
}
for (let x = -599; x < 599; x += 4.3)
  for (let z = -599; z < 599; z += 4.3) {
    total++
    if (Math.abs(x) < 351 && Math.abs(z) < 351 && grows([false, x, z]))
      if (firmWest.some((p) => inside(x, z, p))) never('west', false, x, z)
    if (!grows([true, x, z])) continue
    green++
    for (const name in firm) if (firm[name](x, z)) never(name, true, x, z)
  }
for (let d = 0; d < smith.end; d++) never('ramp', true, smith.x, smith.z + d)
window.result = { wrong, share: green / total, lawn: grows([true, 213, 47]), west: grows([false, -60, 60]) }
`,
  },
  bundle: true,
  write: false,
  loader: { '.png': 'dataurl', '.mp3': 'dataurl' },
  define: { HOSTED: 'false', LOCAL_ROOM: 'false', LOCAL_FLIGHT: 'false' },
  format: 'iife',
})
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage()
  await page.addScriptTag({ content: outputFiles[0].text })
  const result = await page.evaluate(() => window.result)
  console.log(result)
  if (Object.keys(result.wrong).length || result.share < 0.2 || !result.lawn || !result.west)
    throw new Error('Grass is growing in the wrong places')
  console.log('Grass placement passed')
} finally {
  await browser.close()
}
