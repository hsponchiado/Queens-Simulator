import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { inside, near } from '../src/map.js'
import {
  westStops,
  westExtra,
  westGround,
  westFree,
  bowl,
  depth,
  bank,
  south,
  pavilion,
  westRoads,
  westBenches,
  halls,
  yards,
} from '../src/westPlan.js'
// The gate, upper walkway and surrounding campus share one elevation.
const gate = westStops.find((s) => s.name === 'Richardson Stadium')
assert.equal(westGround(gate.x, gate.z), 0)
assert.equal(westGround(bowl.x, bowl.z), -depth)
for (let offset = 0; offset <= bank; offset += 0.4) {
  const east = westGround(bowl.x + bowl.halfWidth + offset, bowl.z)
  const west = westGround(bowl.x - bowl.halfWidth - offset, bowl.z)
  const southBank = westGround(bowl.x, bowl.z + bowl.halfLength + offset)
  assert(Math.max(east, west, southBank) - Math.min(east, west, southBank) < 1e-9)
}
let previous = 0
for (let x = gate.x; x >= bowl.x; x -= 0.1) {
  assert(westFree(x, gate.z), 'Obstruction in the east aisle at ' + x)
  const h = westGround(x, gate.z)
  assert(h <= previous && previous - h < 0.05, 'Unexpected drop at ' + x)
  previous = h
}
for (const sign of [-1, 1]) {
  const x = bowl.x + sign * (bowl.halfWidth + bank / 2)
  assert(!westFree(x, bowl.z + 5), 'A seat block should stop the player')
  assert(westFree(x, bowl.z), 'The centre aisle must stay open')
}
// Both rear stairs connect the practice lawn to the upper deck and the turf.
for (const sign of [-1, 1]) {
  const x = bowl.x + sign * south.stairs
  assert.equal(westGround(x, south.back), 0)
  let last = 0
  for (let z = south.apronEnd + 1; z > bowl.z + bowl.halfLength - 1; z -= 0.1) {
    assert(westFree(x, z), 'Blocked south aisle ' + [x, z])
    const y = westGround(x, z)
    assert(Math.abs(y - last) < 0.05)
    last = y
  }
  assert.equal(last, -depth)
}
// The terrace is level with the concourse, reached from behind, and railed off from the field below.
for (let z = pavilion.back - 2; z < pavilion.front - 1; z += 0.1)
  (assert.equal(westGround(pavilion.x + 27, z), 0),
    assert(westFree(pavilion.x + 27, z), 'Terrace blocked at ' + z))
for (let x = pavilion.x - 40; x < pavilion.x + 40; x += 0.2)
  assert(!westFree(x, pavilion.front) || Math.abs(x - pavilion.x) > pavilion.width / 2, 'Gap in the rail')
for (const [width, line] of westRoads)
  if (width >= 6)
    for (let i = 1; i < line.length; i++) {
      const [x, z] = line[i - 1],
        [a, b] = line[i]
      for (let j = 0; j <= 100; j++) {
        const u = x + ((a - x) * j) / 100,
          v = z + ((b - z) * j) / 100
        assert(
          Math.abs(u - bowl.x) > bowl.halfWidth + bank + width / 2 ||
            v < south.start - width / 2 ||
            v > south.back + south.run + width / 2,
          'Road behind south stands',
        )
      }
    }
// Roads, walks, benches and arrival points keep clear of the buildings, and cars off the car parks’ rows.
for (const [width, line] of westRoads)
  line.slice(1).forEach(([a, b], i) => {
    const [x, z] = line[i],
      length = Math.hypot(a - x, b - z)
    for (let t = 0; t <= length; t += 0.5)
      for (const side of [-0.5, 0, 0.5]) {
        const u = x + ((a - x) * t) / length - ((b - z) / length) * side * width,
          v = z + ((b - z) * t) / length + ((a - x) / length) * side * width
        const hit = halls.find((h) => near(u, v, h.p, 0.2))
        assert(!hit, `${hit?.kind} on a ${width} m way at ${[u, v]}`)
        if (width > 6) assert(!yards.some((p) => inside(u, v, p)), 'Road through a car park at ' + [u, v])
      }
  })
for (const s of westStops) assert(westFree(s.x, s.z), s.name)
for (const [x, z] of westBenches) assert(westFree(x, z), 'Bench in a wall at ' + [x, z])
mkdirSync('.cache', { recursive: true })
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 650 } })
  const errors = []
  page.on('pageerror', (e) => {
    console.error(e)
    errors.push(e)
  })
  page.on('console', (e) => {
    if (e.type() === 'error') console.error(e.text())
  })
  page.setDefaultTimeout(10000)
  await page.goto(new URL('../dist/index.html', import.meta.url).href)
  await page.click('#enter')
  await page.waitForSelector('#loading', { state: 'hidden' })
  const map = () => page.keyboard.press('m')
  const click = (s) => page.locator(s).click()
  const shot = async (name) => {
    await page.waitForTimeout(380)
    await page.screenshot({ path: '.cache/west-' + name + '.jpg', quality: 90 })
  }
  await map()
  await click('.campuses button:last-child')
  await shot('map')
  const points = [...westStops, ...westExtra]
  for (let i = 0; i < points.length; i++) {
    if (i) await map()
    await page.locator('#places button').nth(i).click()
    await page.waitForSelector('#panel', { state: 'hidden' })
    assert.equal(await page.locator('.where').textContent(), 'West Campus')
    await shot(i)
    if (points[i] === gate) {
      await page.keyboard.down('w')
      await page.waitForFunction(() => document.querySelector('#tour span').textContent === '1 / 6')
      await page.keyboard.up('w')
      await page.keyboard.press('e')
      await page.keyboard.down('w')
      await page.waitForTimeout(1600)
      await page.keyboard.up('w')
      await shot('descent')
    }
  }
  await page.keyboard.press('e')
  assert.equal(await page.locator('#bike').getAttribute('aria-pressed'), 'true')
  await page.keyboard.down('w')
  await page.waitForTimeout(500)
  await page.keyboard.up('w')
  await click('#time')
  await page.getByRole('button', { name: 'Night', exact: true }).click()
  await shot('night')
  await page.setViewportSize({ width: 390, height: 844 })
  await click('#mini')
  await shot('mobile')
  await click('.campuses button:first-child')
  assert.equal(await page.locator('#places button').count(), 86)
  await page.locator('#places button').first().click()
  await page.waitForSelector('#panel', { state: 'hidden' })
  assert.equal(await page.locator('.where').textContent(), 'Kingston, Ontario')
  assert.deepEqual(errors, [])
  console.log('West travel, bike, night and mobile return passed')
} finally {
  await browser.close()
}
