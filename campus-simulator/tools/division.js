// Capture both sides of the shared view via the same travel and flight controls as the player.
import { chromium } from 'playwright-core'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--enable-unsafe-swiftshader', '--use-angle=metal'],
})
try {
  const page = await browser.newPage({ viewport: { width: 1760, height: 850 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(pathToFileURL(resolve('.cache/local-flight/index.html')).href)
  await page.waitForSelector('#loading', { state: 'hidden' })
  await page.keyboard.press('m')
  await page.fill('#findPlace', '86')
  await page.locator('#places .place:visible').click()
  await page.addStyleTag({ content: '#hud{display:none}' })
  const capture = async (name) => {
    await page.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))),
    )
    await page.screenshot({ path: name + '.jpg', quality: 95 })
  }
  await capture('division')
  await page.keyboard.press('f')
  await page.mouse.move(830, 420)
  await page.mouse.wheel(0, -200)
  await page.waitForFunction(() => document.querySelector('#altitude').textContent === '65 m')
  await page.mouse.down()
  await page.mouse.move(802, 362, { steps: 4 })
  await page.mouse.up()
  await capture('division-flight')
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
