import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { westStops, westExtra, westGround, westFree, bowl, depth, bank } from '../src/westPlan.js'
// The gate, upper walkway and surrounding campus share one elevation.
const gate = westStops.find((s) => s.name === 'Richardson Stadium')
assert.equal(westGround(gate.x, gate.z), 0)
assert.equal(westGround(bowl.x, bowl.z), -depth)
let previous = 0
for (let x = gate.x + 12; x >= bowl.x; x -= 0.1) {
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
