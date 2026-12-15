import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { stack } from '../src/services.js'
import { clearance, landing } from '../src/flight.js'
import { buildings, free, ground } from '../src/map.js'
assert(clearance(stack.x, stack.z) > ground(stack.x, stack.z) + stack.h + 2)
for (const [x, z] of [
  [0, 0],
  [-206, 161],
  [-510, 499],
  [400, 490],
  [-100, 455],
  ...buildings.map(([, , p]) => p[0]).filter(([x, z]) => x >= -509 && x <= 420 && z >= -453 && z <= 499),
]) {
  assert(free(...landing(x, z)), 'Blocked landing ' + [x, z])
}
mkdirSync('.cache/views', { recursive: true })
const b = await chromium.launch({
  channel: 'chrome',
  args: ['--use-angle=metal', '--enable-unsafe-swiftshader'],
})
try {
  const url = pathToFileURL(resolve('.cache/local-flight/index.html')).href
  const p = await b.newPage({ viewport: { width: 1360, height: 800 } })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.goto(url)
  await p.waitForSelector('#loading', { state: 'hidden' })
  await p.keyboard.press('f')
  await p.waitForSelector('#climb', { state: 'visible' })
  // The controls appear before the first airborne frame writes the altitude.
  const altitudeReady = () => Number.isFinite(parseInt(document.querySelector('#altitude').textContent))
  await p.waitForFunction(altitudeReady)
  const altitude = async () => parseInt(await p.innerText('#altitude'))
  const start = await altitude()
  await p.screenshot({ path: '.cache/views/flight.jpg', quality: 93 })
  for (const width of [1160, 1111, 1051, 1024, 970, 945, 820, 801]) {
    await p.setViewportSize({ width, height: 760 })
    const hint = await p.locator('#hints').boundingBox(),
      tour = await p.locator('#tour').boundingBox()
    assert(!hint || hint.x + hint.width < tour.x, 'Overlapping flight hints at ' + width)
  }
  await p.keyboard.down('e')
  await p.waitForFunction((h) => parseInt(document.querySelector('#altitude').textContent) > h + 14, start)
  await p.keyboard.up('e')
  await p.keyboard.down('Shift')
  await p.keyboard.down('w')
  await p.waitForTimeout(1120)
  await p.keyboard.up('w')
  await p.keyboard.up('Shift')
  await p.keyboard.down('q')
  await p.waitForFunction((h) => parseInt(document.querySelector('#altitude').textContent) < h + 6, start)
  await p.keyboard.up('q')
  await p.screenshot({ path: '.cache/views/moved.jpg' })
  assert.equal(await p.innerText('#tour span'), '0 / 9')
  await p.keyboard.press('f')
  assert.equal(await p.getAttribute('#fly', 'aria-pressed'), 'false')
  await p.close()
  const mobile = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
  mobile.on('pageerror', (e) => errors.push(e.message))
  await mobile.goto(url)
  await mobile.waitForSelector('#loading', { state: 'hidden' })
  await mobile.tap('#mini')
  await mobile.locator('#places button').nth(22).click()

  await mobile.tap('#fly')
  await mobile.waitForSelector('#climb')
  const dev = await mobile.context().newCDPSession(mobile)
  const pt = await mobile.locator('#up').boundingBox()
  await mobile.waitForFunction(altitudeReady)
  const h = parseInt(await mobile.innerText('#altitude'))
  await dev.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: pt.x + 15, y: pt.y + 20 }],
  })
  await mobile.waitForFunction((n) => parseInt(document.querySelector('#altitude').textContent) > n + 4, h)
  await dev.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  await mobile.screenshot({ path: '.cache/views/flymobile.jpg' })
  await mobile.tap('#mini')
  await mobile.locator('#places button').last().tap()
  assert.equal(await mobile.getAttribute('#fly', 'aria-pressed'), 'false')
  assert.deepEqual(errors, [])
  console.log('Flight controls, landing checks, mobile altitude, map travel and tour isolation passed.')
} finally {
  await b.close()
}
